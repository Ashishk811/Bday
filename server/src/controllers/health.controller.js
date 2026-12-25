export const createHealthController = (env) => (_req, res) => {
  res.set('Cache-Control', 'no-store').json({
    success: true,
    data: {
      status: 'ok',
      environment: env.nodeEnv,
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    },
  });
};
