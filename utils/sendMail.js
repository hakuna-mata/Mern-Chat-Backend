let MailGen = require("mailgen")
let nodemailer = require("nodemailer")

module.exports.sendMail = async (options) => {
  const mailGenerator = new MailGen({
    theme: 'default',

    product: {
      name: 'Task Manager',
      link: 'https://taskmanagerlink.com',
    },
  });

  const emailTextual = mailGenerator.generatePlaintext(options.mailgenContent);

  const emailHtml = mailGenerator.generate(options.mailgenContent);

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),

    auth: {
      user: process.env.SMTP_USERNAME,
      pass: process.env.SMTP_PASSWORD,
    },
  });

  const mail = {
    from: 'rohan@example.com',
    to: options.email,
    subject: options.subject,
    text: emailTextual,
    html: emailHtml,
  };

  try {
    const info = await transporter.sendMail(mail);

    console.log('Email sent successfully:', info.messageId);

    return info;
  } catch (error) {
    console.error('Email service failed. Check your Mailtrap credentials.');

    console.error('Error:', error);

    throw error;
  }
};



module.exports.forgotPasswordMailGenContent = (username, passwordResetUrl) => {
  return {
    body: {
      name: username,
      intro: 'We got a request to reset the password of your account',
      action: {
        instructions: 'To reset your password click on the following button',
        button: {
          color: 'green',
          text: 'Reset your password',
          link: passwordResetUrl,
        },
      },
      outro:
        "Need help, or have questions? Just reply to this email, we'd love to help.",
    },
  };
};


