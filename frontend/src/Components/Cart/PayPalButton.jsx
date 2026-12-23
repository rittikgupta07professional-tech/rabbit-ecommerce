
import React from "react";
import {
  PayPalButtons,
  PayPalScriptProvider,
} from "@paypal/react-paypal-js";

const PayPalButton = ({ amount, onSuccess, onError }) => {
  const clientId = import.meta.env.VITE_PAYPAL_CLIENT_ID;

  if (!clientId) {
    return <p>PayPal Client ID is missing.</p>;
  }

  return (
    <PayPalScriptProvider
      options={{
        "client-id": clientId,
        currency: "USD",
        intent: "capture",
        components: "buttons",
      }}
    >
      <PayPalButtons
        style={{
          layout: "vertical",
          color: "gold",
          shape: "rect",
          label: "paypal",
        }}
        forceReRender={[amount]}
        createOrder={(data, actions) => {
          const total = Number(amount).toFixed(2);

          return actions.order.create({
            purchase_units: [
              {
                amount: {
                  currency_code: "USD",
                  value: total,
                },
              },
            ],
          });
        }}
        onApprove={async (data, actions) => {
          try {
            const details = await actions.order.capture();
            await onSuccess(details);
          } catch (error) {
            console.error("Payment capture error:", error);
            onError?.(error);
          }
        }}
        onCancel={() => {
          console.log("Payment cancelled by user");
        }}
        onError={(error) => {
          console.error("PayPal error:", error);
          onError?.(error);
        }}
      />
    </PayPalScriptProvider>
  );
};

export default PayPalButton;
