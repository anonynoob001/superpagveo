// Config e segredos do backend (SkalePay/XS Pay + PagVeo + UTMify + Meta CAPI + Trackou).
// Fica em _lib (prefixo "_") pra o Cloudflare Pages NÃO tratar como rota pública.
export const DEFAULT_GATEWAY = "xspay"; // "xspay" (SkalePay / XS Pay) ou "pagveo"
export const DEFAULT_AUTO_FALLBACK = true;
export const GATEWAY_ADMIN_PIN = "2580"; // Pode ser sobrescrito pela env var GATEWAY_ADMIN_PIN na Cloudflare

// SkalePay / XS Pay (mesmo gateway)
export const XSPAY_CLIENT_ID = "f1535563-5d49-44be-8586-d2d3c45d6465";
export const XSPAY_API_KEY = "skcs_q_jhBtG5_mOya_OLJOowW4X6VMA4G22aPztG08K7XtE";

// PagVeo
export const PAGVEO_CLIENT_ID = "pv_live_d6b023cba39ca82f33fbb0b9";
export const PAGVEO_CLIENT_SECRET = "sk_live_m6zWIFuBrG4bBtMMye60Urq7Z2UHBI4nOJIJZPXs7M0";
export const PAGVEO_WEBHOOK_SECRET = "whsec_BSh2D61LNmnnoKS2o5gwgDqCae45UHa7";

// Rastreamento
export const META_ACCESS_TOKEN = "EAAUS0MbgMdcBSwFqVmtzZBPl9fwkPBaMDia1oscT36ZB9n0qwVQfTE8QtGhSfE7VDzNvKmVGxZCmb7iWkUtttjXYBcXUirkAvQSUWdaZA2yenYtQoiS7agrtlUgYm2Ayg9CDygdffS3YtzP3rFOhg08WliFSOPWEdy2eukXzQnmzLxhYxLwY48ykhMpDpwZDZD";
export const META_PIXEL_ID = "28556546307345693";
export const META_API_VERSION = "v25.0";
export const META_TEST_EVENT_CODE = "";
export const TRACKOU_WEBHOOK_URL = "https://trackou.io/api/webhooks/pagveo/whk_0f090f26ca84a3039d55b5cae20968565422d8277a9c394649b85820309138ce";

// APIs de CPF (podem ser sobrescritas via Environment Variables na Cloudflare)
export const CPF_API_ELAIFLOW_USER = "b77d4e71eeeb5f5744b118acf8b84638";
export const CPF_API_DNNL_TOKEN = "4097";
export const CPF_API_ZAPGROUP_TOKEN = "8b00b8adc1f9cdc83f02d6c680b8d6fcce64e08c7907283a7c13e3616ac56635";
