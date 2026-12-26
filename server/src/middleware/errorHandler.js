export function notFoundHandler(_req, res) {
  res.status(404).json({ message: 'API route not found.' });
}

export function errorHandler(err, _req, res, _next) {
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON request body.' });
  }

  // Postgres / PostgREST error codes
  if (err?.code === '22P02') {
    return res.status(404).json({ message: 'Requested record not found.' });
  }

  if (err?.code === '23505') {
    return res.status(409).json({ message: 'A record with this value already exists.' });
  }

  if (err?.code === '23503') {
    return res.status(400).json({ message: 'Referenced record does not exist.' });
  }

  if (err?.code === '23514') {
    return res.status(400).json({ message: 'One or more values violate validation rules.' });
  }

  if (err?.message === 'Not allowed by CORS') {
    return res.status(403).json({ message: 'Origin is not allowed.' });
  }

  console.error('[Server Error]', err);
  return res.status(500).json({ message: 'Something went wrong on the server.' });
}
