export function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export function getOtpHtml(otp) {
  return `
  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
    <title>OTP Verification</title>
  </head>

  <body style="
    margin: 0;
    padding: 0;
    background-color: #f4f7fb;
    font-family: Arial, sans-serif;
  ">

    <div style="
      max-width: 500px;
      margin: 40px auto;
      background: #ffffff;
      border-radius: 14px;
      overflow: hidden;
      box-shadow: 0 4px 18px rgba(0,0,0,0.1);
    ">

      <!-- Header -->
      <div style="
        background: linear-gradient(135deg, #00296b, #00509d);
        padding: 30px;
        text-align: center;
        color: white;
      ">
        <h1 style="
          margin: 0;
          font-size: 28px;
          letter-spacing: 1px;
        ">
          OTP Verification
        </h1>
      </div>

      <!-- Content -->
      <div style="padding: 35px; color: #333;">
        
        <h2 style="
          margin-top: 0;
          color: #00296b;
          text-align: center;
        ">
          Verify Your Account
        </h2>

        <p style="
          font-size: 16px;
          line-height: 1.7;
          color: #555;
          text-align: center;
        ">
          Use the following One-Time Password (OTP) to complete your verification process.
        </p>

        <!-- OTP Box -->
        <div style="
          margin: 30px auto;
          width: fit-content;
          background: #ffd500;
          color: #00296b;
          padding: 18px 35px;
          font-size: 32px;
          font-weight: bold;
          border-radius: 10px;
          letter-spacing: 8px;
          box-shadow: 0 3px 10px rgba(0,0,0,0.15);
        ">
          ${otp}
        </div>

        <p style="
          text-align: center;
          color: #666;
          font-size: 14px;
          line-height: 1.6;
        ">
          This OTP is valid for <b>5 minutes</b>.<br/>
          Please do not share it with anyone.
        </p>

      </div>

      <!-- Footer -->
      <div style="
        background: #f1f5f9;
        padding: 18px;
        text-align: center;
        font-size: 13px;
        color: #777;
      ">
        © 2026 Your Company. All rights reserved.
      </div>

    </div>

  </body>
  </html>
  `;
}