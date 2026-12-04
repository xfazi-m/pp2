function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildClientEmailHtml({ name, logoUrl }) {
  const firstName = escapeHtml((name || "").trim().split(/\s+/)[0] || "Cześć");
  return `<!DOCTYPE html>
<html lang="pl">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:32px 16px;background-color:#f6f6f7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#18181b;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;margin:0 auto;background-color:#ffffff;border:1px solid #e4e4e7;border-radius:16px;">
    <tr>
      <td style="padding:36px 32px;">
        <img src="${escapeHtml(logoUrl)}" alt="xfazi.pl" style="display:block;height:28px;width:auto;margin:0 0 28px 0;">
        <h1 style="margin:0 0 14px 0;font-size:22px;line-height:1.3;font-weight:600;color:#18181b;">Otrzymałem Twoją wiadomość</h1>
        <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#3f3f46;">Cześć ${firstName},</p>
        <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#3f3f46;">Dziękuję za kontakt przez formularz na stronie xfazi.pl. Właśnie otrzymałem Twoją wiadomość i odpowiem najszybciej jak będę mógł.</p>
        <p style="margin:0 0 26px 0;font-size:15px;line-height:1.6;color:#3f3f46;">Odpowiedź otrzymasz z mojego oficjalnego adresu e-mail: <a href="mailto:xfazi.pl@gmail.com" style="color:#18181b;font-weight:600;text-decoration:underline;">xfazi.pl@gmail.com</a>.</p>
        <div style="border-top:1px solid #f4f4f5;padding-top:18px;font-size:13px;line-height:1.5;color:#71717a;">
          xfazi.pl &middot; Franciszek Minor
        </div>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function buildClientEmailText({ name }) {
  const firstName = (name || "").trim().split(/\s+/)[0] || "Cześć";
  return `Cześć ${firstName},\n\nDziękuję za kontakt przez formularz na stronie xfazi.pl. Właśnie otrzymałem Twoją wiadomość i odpowiem najszybciej jak będę mógł.\n\nOdpowiedź otrzymasz z mojego oficjalnego adresu e-mail: xfazi.pl@gmail.com.\n\nxfazi.pl - Franciszek Minor`;
}

function buildOwnerEmailHtml({ name, email, interest, project, projectUrl, logoUrl }) {
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeInterest = escapeHtml(interest || "Nie określono");
  const safeProject = escapeHtml(project).replace(/\r?\n/g, "<br>");
  const cleanUrl = (projectUrl || "").trim();
  const safeUrl = escapeHtml(cleanUrl);
  const urlRow = cleanUrl
    ? `<a href="${safeUrl}" style="color:#18181b;text-decoration:underline;word-break:break-all;">${safeUrl}</a>`
    : `<span style="color:#71717a;">Brak</span>`;

  return `<!DOCTYPE html>
<html lang="pl">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:32px 16px;background-color:#f6f6f7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#18181b;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background-color:#ffffff;border:1px solid #e4e4e7;border-radius:16px;">
    <tr>
      <td style="padding:36px 32px;">
        <img src="${escapeHtml(logoUrl)}" alt="xfazi.pl" style="display:block;height:28px;width:auto;margin:0 0 24px 0;">
        <h1 style="margin:0 0 8px 0;font-size:20px;line-height:1.3;font-weight:600;color:#18181b;">Nowe zapytanie z formularza</h1>
        <p style="margin:0 0 24px 0;font-size:14px;line-height:1.5;color:#71717a;">Ktoś przesłał wiadomość na xfazi.pl. Możesz odpowiedzieć bezpośrednio na ten mail.</p>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;font-size:14px;line-height:1.55;">
          <tr>
            <td style="padding:10px 0;border-top:1px solid #f4f4f5;color:#71717a;width:190px;vertical-align:top;">Imię i nazwisko</td>
            <td style="padding:10px 0;border-top:1px solid #f4f4f5;color:#18181b;font-weight:500;">${safeName}</td>
          </tr>
          <tr>
            <td style="padding:10px 0;border-top:1px solid #f4f4f5;color:#71717a;vertical-align:top;">E-mail</td>
            <td style="padding:10px 0;border-top:1px solid #f4f4f5;color:#18181b;"><a href="mailto:${safeEmail}" style="color:#18181b;text-decoration:underline;">${safeEmail}</a></td>
          </tr>
          <tr>
            <td style="padding:10px 0;border-top:1px solid #f4f4f5;color:#71717a;vertical-align:top;">Czego szukasz</td>
            <td style="padding:10px 0;border-top:1px solid #f4f4f5;color:#18181b;">${safeInterest}</td>
          </tr>
          <tr>
            <td style="padding:10px 0;border-top:1px solid #f4f4f5;color:#71717a;vertical-align:top;">Opowiedz mi o swoim projekcie</td>
            <td style="padding:10px 0;border-top:1px solid #f4f4f5;color:#18181b;">${safeProject}</td>
          </tr>
          <tr>
            <td style="padding:10px 0;border-top:1px solid #f4f4f5;border-bottom:1px solid #f4f4f5;color:#71717a;vertical-align:top;">Link do projektu lub prototypu</td>
            <td style="padding:10px 0;border-top:1px solid #f4f4f5;border-bottom:1px solid #f4f4f5;color:#18181b;">${urlRow}</td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function buildOwnerEmailText({ name, email, interest, project, projectUrl }) {
  return `Nowe zapytanie ze strony xfazi.pl\n\nImię i nazwisko: ${name}\nE-mail: ${email}\nCzego szukasz: ${interest || "Nie określono"}\nOpowiedz mi o swoim projekcie:\n${project}\nLink do projektu lub prototypu: ${projectUrl || "Brak"}`;
}

async function sendBrevoEmail(apiKey, payload) {
  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "accept": "application/json",
      "content-type": "application/json",
      "api-key": apiKey,
    },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const details = await response.text();
    throw new Error(`Brevo API ${response.status}: ${details}`);
  }
  return response.json();
}

export async function onRequestPost({ request, env }) {
  try {
    const apiKey = env.BREVO_API_KEY;
    if (!apiKey) {
      return new Response(
        JSON.stringify({ ok: false, error: "Brak skonfigurowanego klucza BREVO_API_KEY." }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }

    const body = await request.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim();
    const rawInterest = String(body.interest || "").trim();
    const interest =
      !rawInterest || rawInterest === "Czego szukasz? (opcjonalnie)" || rawInterest === "Bez preferencji"
        ? "Nie określono"
        : rawInterest;
    const project = String(body.project || "").trim();
    const projectUrl = String(body.projectUrl || "").trim();

    if (!name || !email || !email.includes("@") || !project) {
      return new Response(
        JSON.stringify({ ok: false, error: "Uzupełnij imię i nazwisko, poprawny e-mail oraz opis projektu." }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const senderEmail = (env.BREVO_SENDER_EMAIL || "xfazi.pl@gmail.com").trim();
    const logoUrl = `${new URL(request.url).origin}/assets/images/xfazi-logo.png`;

    await Promise.all([
      sendBrevoEmail(apiKey, {
        sender: { name: "xfazi.pl", email: senderEmail },
        replyTo: { name: "Franciszek Minor (xfazi.pl)", email: "xfazi.pl@gmail.com" },
        to: [{ email, name }],
        subject: "Otrzymałem Twoją wiadomość - xfazi.pl",
        htmlContent: buildClientEmailHtml({ name, logoUrl }),
        textContent: buildClientEmailText({ name }),
      }),
      sendBrevoEmail(apiKey, {
        sender: { name: "xfazi.pl Formularz", email: senderEmail },
        replyTo: { name, email },
        to: [{ email: "xfazi.pl@gmail.com", name: "Franciszek Minor" }],
        subject: `Nowe zapytanie ze strony xfazi.pl - ${name}`,
        htmlContent: buildOwnerEmailHtml({ name, email, interest, project, projectUrl, logoUrl }),
        textContent: buildOwnerEmailText({ name, email, interest, project, projectUrl }),
      }),
    ]);

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ ok: false, error: err && err.message ? err.message : "Błąd wysyłki wiadomości." }),
      { status: 502, headers: { "Content-Type": "application/json" } }
    );
  }
}
