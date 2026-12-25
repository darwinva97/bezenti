import type { Locale } from "../i18n/config";

type Text = Record<Locale, string>;

/**
 * Planes de correo. Precio anual en soles, IGV incluido.
 * El espacio es TOTAL por empresa, no por buzón. El límite de envío es el que
 * vigila el servidor. Todo sale de infra-contabo (manifiestos/correo/planes.json,
 * guardia/limites.json y plan/limites.ndjson) y se comprueba con
 * pruebas/planes_correo_banco.py: si cambia allí, cámbialo aquí.
 */
export const mailPlans = [
  { key: "basic", name: { es: "Básico", en: "Basic" }, price: 220, mailboxes: 5, storageGb: 10 },
  { key: "business", name: { es: "Empresa", en: "Business" }, price: 450, mailboxes: 20, storageGb: 40 },
] as const;

export const migrationFrom = 80;

export const mailCopy = {
  es: {
    title: "Planes y precios",
    intro: "Pagas por empresa, no por cada buzón. Precios por año, con IGV incluido.",
    perYear: "al año",
    mailboxes: "Buzones",
    storage: "Espacio total, a repartir entre los buzones",
    included: "Incluido en los dos planes",
    ask: "Pedir este plan",
    migration: `¿Ya tienes correo en otro proveedor? Movemos tus mensajes desde S/ ${migrationFrom}, pago único según la cantidad de buzones.`,
    faqTitle: "Antes de contratar",
    message: (plan: string) => `Hola Bezenti, me interesa el plan de correo ${plan}.`,
  },
  en: {
    title: "Plans and pricing",
    intro: "You pay per company, not per mailbox. Prices are per year in Peruvian soles, tax (IGV) included.",
    perYear: "per year",
    mailboxes: "Mailboxes",
    storage: "Total storage, shared across mailboxes",
    included: "Included in both plans",
    ask: "Request this plan",
    migration: `Already have email with another provider? We move your messages from S/ ${migrationFrom}, a one-off fee based on the number of mailboxes.`,
    faqTitle: "Before you sign up",
    message: (plan: string) => `Hi Bezenti, I'm interested in the ${plan} email plan.`,
  },
} satisfies Record<Locale, unknown>;

export const mailIncluded: Record<Locale, string[]> = {
  es: [
    "Direcciones con tu propio dominio",
    "Webmail, y acceso desde Outlook, Thunderbird o el celular (IMAP, POP3 y SMTP)",
    "Filtro antispam en el correo que recibes",
    "SPF, DKIM y DMARC configurados en tu dominio",
    "Copias de seguridad diarias",
    "Ayuda para configurar tus dispositivos",
  ],
  en: [
    "Addresses on your own domain",
    "Webmail, plus access from Outlook, Thunderbird or your phone (IMAP, POP3 and SMTP)",
    "Spam filtering on incoming mail",
    "SPF, DKIM and DMARC set up on your domain",
    "Daily backups",
    "Help setting up your devices",
  ],
};

export const mailFaqs: { q: Text; a: Text }[] = [
  {
    q: { es: "¿Puedo enviar publicidad masiva?", en: "Can I send bulk marketing?" },
    a: {
      es: "No desde estos planes: son para el correo del día a día. Cada buzón puede escribir a unas 50 direcciones externas por hora y 200 por día. Vigilamos los envíos anormales para proteger la reputación de todos los dominios. Si necesitas campañas, te proponemos un servicio aparte.",
      en: "Not with these plans: they are for day-to-day email. Each mailbox can write to about 50 external addresses per hour and 200 per day. We watch for abnormal sending to protect every domain's reputation. If you need campaigns, we'll suggest a separate service.",
    },
  },
  {
    q: { es: "¿Qué tamaño pueden tener los adjuntos?", en: "How large can attachments be?" },
    a: {
      es: "Hasta 25 MB por mensaje, igual que en Gmail. Si se llena el espacio de tu empresa, los mensajes nuevos esperan hasta 3 días en nuestro servidor y entran solos cuando borras correo o amplías el plan. Pasado ese plazo, vuelven a quien los envió.",
      en: "Up to 25 MB per message, the same as Gmail. If your company's storage fills up, new messages wait on our server for up to 3 days and arrive on their own once you delete some mail or upgrade. After that, they go back to the sender.",
    },
  },
  {
    q: { es: "¿Mis correos pueden llegar a spam?", en: "Could my emails land in spam?" },
    a: {
      es: "Con un dominio nuevo puede pasar las primeras semanas, porque Gmail y Outlook todavía no lo conocen. Dejamos la autenticación del dominio lista y te decimos cómo empezar. La decisión final siempre es de quien recibe, así que nadie puede garantizarte la bandeja de entrada.",
      en: "With a new domain it can happen during the first weeks, because Gmail and Outlook don't know it yet. We set up domain authentication and show you how to start. The receiving provider always has the final say, so nobody can guarantee the inbox.",
    },
  },
  {
    q: { es: "¿Qué necesito para empezar?", en: "What do I need to get started?" },
    a: {
      es: "Un dominio y acceso a su DNS. Si no tienes dominio, lo registramos contigo; se paga aparte. Si ya usas otro correo, preparamos los buzones antes de cambiar el dominio.",
      en: "A domain and access to its DNS. If you don't have a domain, we register one with you; it is billed separately. If you already use another email service, we prepare the mailboxes before switching the domain.",
    },
  },
  {
    q: { es: "¿Y si necesito más buzones o espacio?", en: "What if I need more mailboxes or storage?" },
    a: {
      es: "Escríbenos con la cantidad y te damos un precio cerrado antes de hacer ningún cambio.",
      en: "Write to us with the numbers and we'll give you a fixed price before changing anything.",
    },
  },
];
