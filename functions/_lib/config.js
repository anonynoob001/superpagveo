// Config e segredos do backend (XS Pagamentos + UTMify + Meta CAPI + Trackou).
// Fica em _lib (prefixo "_") pra o Cloudflare Pages NÃO tratar como rota pública.
export const XSPAY_CLIENT_ID = "f1535563-5d49-44be-8586-d2d3c45d6465";
export const XSPAY_API_KEY = "skcs_q_jhBtG5_mOya_OLJOowW4X6VMA4G22aPztG08K7XtE";
// Opcional: caso configure um segredo de webhook no painel da XS Pagamentos, cole aqui.
export const XSPAY_WEBHOOK_SECRET = "";

export const UTMIFY_API_TOKEN = "sdYnu8UAP6G280pIWv9rNuMFKp5qWa737xyQ";
export const META_ACCESS_TOKEN = "EAAUS0MbgMdcBSwFqVmtzZBPl9fwkPBaMDia1oscT36ZB9n0qwVQfTE8QtGhSfE7VDzNvKmVGxZCmb7iWkUtttjXYBcXUirkAvQSUWdaZA2yenYtQoiS7agrtlUgYm2Ayg9CDygdffS3YtzP3rFOhg08WliFSOPWEdy2eukXzQnmzLxhYxLwY48ykhMpDpwZDZD";
export const META_PIXEL_ID = "28556546307345693";
export const META_API_VERSION = "v25.0";
export const META_TEST_EVENT_CODE = "TEST5702";

// A Trackou não possui webhook nativo para XS Pagamentos.
// Para ativar o envio na Trackou com XS Pagamentos, crie um webhook "Genérico" na Trackou
// e cole a chave whk_... em TRACKOU_WEBHOOK_SECRET abaixo.
export const TRACKOU_WEBHOOK_URL = "https://trackou.io/api/webhooks/sales";
export const TRACKOU_WEBHOOK_SECRET = "";
