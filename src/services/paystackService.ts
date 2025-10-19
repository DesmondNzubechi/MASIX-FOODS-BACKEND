import https from "https";

export const initializePaystackPayment = (
  email: string,
  amount: number,
  metadata: any,
  paystackSecret: string,
  callback_url: string
): Promise<{ authorization_url: string; reference: string }> => {
  return new Promise((resolve, reject) => {
    const params = JSON.stringify({
      email,
      amount: amount * 100, // Paystack expects amount in kobo
      callback_url,
      metadata,
    });

    const options = {
      hostname: "api.paystack.co",
      port: 443,
      path: "/transaction/initialize",
      method: "POST",
      headers: {
        Authorization: `Bearer ${paystackSecret}`,
        "Content-Type": "application/json",
      },
    };

    const reqPaystack = https.request(options, (resPaystack) => {
      let data = "";

      resPaystack.on("data", (chunk) => {
        data += chunk;
      });

      resPaystack.on("end", () => {
        const response = JSON.parse(data);
        if (response.status) {
          resolve({
            authorization_url: response.data.authorization_url,
            reference: response.data.reference,
          });
        } else {
          reject(new Error(response.message || "Payment initiation failed"));
        }
      });
    });

    reqPaystack.on("error", (error) => {
      reject(error);
    });

    reqPaystack.write(params);
    reqPaystack.end();
  });
}; 