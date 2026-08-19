export const handlePayment = async ({ razorpayOrderId, amount, userInfo, onSuccess, onFailure }) => {
  // Guard: if the backend returned a mock/fallback ID, the gateway is down — do NOT simulate payment
  if (razorpayOrderId && razorpayOrderId.startsWith("mock_rzp_")) {
    const err = new Error("Payment gateway is currently unavailable. Please try again later or contact support.");
    if (onFailure) onFailure(err);
    return;
  }


  if (!window.Razorpay) {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);
    await new Promise(resolve => {
      script.onload = resolve;
    });
  }

  const options = {
    key: import.meta.env.VITE_RAZORPAY_KEY_ID,
    amount: amount, // already in paise from server order
    currency: "INR",
    name: "Food Ordering App",
    description: "Order Payment",
    order_id: razorpayOrderId, // link transaction to server-side order
    handler: function (response) {
      console.log("Payment Success:", response);
      onSuccess(response);
    },
    prefill: {
      name: userInfo.name,
      email: "test@example.com",
      contact: userInfo.phone
    },
    theme: {
      color: "#F37254"
    }
  };

  const paymentObject = new window.Razorpay(options);
  paymentObject.on('payment.failed', function (response) {
    console.error("Payment Failed:", response.error);
    if (onFailure) onFailure(response.error);
  });
  paymentObject.open();
};
