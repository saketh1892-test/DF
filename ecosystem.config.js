module.exports = { apps: [{ name: 'precious-pick-agent', script: 'index.js', cwd: '/root/group-agent-build', autorestart: true, watch: false, max_restarts: 10, env: { NODE_ENV: 'production' } }] };
