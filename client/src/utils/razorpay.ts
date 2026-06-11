declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => { open: () => void };
  }
}

const loadRazorpayScript = (): Promise<boolean> =>
  new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

interface PaymentOptions {
  keyId: string;
  amount: number;
  orderId: string;
  name?: string;
  description?: string;
  userName?: string;
  userEmail?: string;
  onSuccess: (response: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) => void;
  onFailure?: () => void;
}

export const initiateRazorpayPayment = async ({
  keyId,
  amount,
  orderId,
  name = 'Clothio',
  description = 'Payment',
  userName,
  userEmail,
  onSuccess,
  onFailure,
}: PaymentOptions) => {
  const loaded = await loadRazorpayScript();

  if (!loaded || orderId.startsWith('order_demo_')) {
    const demoPaymentId = `pay_demo_${Date.now()}`;
    onSuccess({
      razorpay_order_id: orderId,
      razorpay_payment_id: demoPaymentId,
      razorpay_signature: 'demo_signature',
    });
    return;
  }

  const options = {
    key: keyId,
    amount: Math.round(amount * 100),
    currency: 'INR',
    name,
    description,
    order_id: orderId,
    prefill: { name: userName, email: userEmail },
    theme: { color: '#f43f5e' },
    handler: (response: {
      razorpay_order_id: string;
      razorpay_payment_id: string;
      razorpay_signature: string;
    }) => onSuccess(response),
    modal: { ondismiss: onFailure },
  };

  const rzp = new window.Razorpay(options);
  rzp.open();
};
