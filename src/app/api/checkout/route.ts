import { NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const items: { id: string; quantity: number }[] = body.items ?? [];

  if (!items.length) {
    return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
  }

  const clerkUser = await currentUser();
  if (!clerkUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await prisma.user.upsert({
    where: { id: userId },
    update: {
      email: clerkUser.emailAddresses[0]?.emailAddress ?? "",
      name: `${clerkUser.firstName ?? ""} ${clerkUser.lastName ?? ""}`.trim(),
    },
    create: {
      id: userId,
      email: clerkUser.emailAddresses[0]?.emailAddress ?? "",
      name: `${clerkUser.firstName ?? ""} ${clerkUser.lastName ?? ""}`.trim(),
    },
  });

  const productIds = items.map((item) => item.id);
  const products = await prisma.product.findMany({
    where: { id: { in: productIds }, status: "ACTIVE" },
    include: { vendor: true },
  });

  if (!products.length) {
    return NextResponse.json({ error: "No valid products" }, { status: 400 });
  }

  const lineItems = products.map((product) => {
    const quantity =
      items.find((item) => item.id === product.id)?.quantity ?? 1;
    return {
      price_data: {
        currency: product.currency.toLowerCase(),
        product_data: {
          name: product.name,
        },
        unit_amount: Math.round(Number(product.price) * 100),
      },
      quantity,
    };
  });

  const total = products.reduce((sum, product) => {
    const quantity =
      items.find((item) => item.id === product.id)?.quantity ?? 1;
    return sum + Number(product.price) * quantity;
  }, 0);

  const order = await prisma.order.create({
    data: {
      userId,
      total,
      currency: products[0]?.currency ?? "USD",
      items: {
        create: products.map((product) => {
          const quantity =
            items.find((item) => item.id === product.id)?.quantity ?? 1;
          return {
            productId: product.id,
            vendorId: product.vendorId,
            quantity,
            unitPrice: product.price,
            total: Number(product.price) * quantity,
          };
        }),
      },
    },
  });

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: lineItems,
    customer_email: clerkUser.emailAddresses[0]?.emailAddress,
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/orders?success=true`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/cart?canceled=true`,
    metadata: {
      orderId: order.id,
      userId,
    },
  });

  await prisma.order.update({
    where: { id: order.id },
    data: { stripeSessionId: session.id },
  });

  return NextResponse.json({ url: session.url });
}
