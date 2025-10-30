// Handler de prueba minimo en ESM
export default async function handler(req, res) {
  return res.json({ success: true, message: 'Handler de prueba OK' });
}