# La página en Coolify: build pack "Dockerfile", puerto 3000. No se compila nada.
# SITIO_DOMINIO: el dominio que va en los enlaces para WhatsApp y Google. ERP_URL: solo si cambia el del ERP.
FROM node:22-slim
WORKDIR /app
COPY index.html estilo.css servidor.mjs ./
COPY api ./api
COPY js ./js
COPY fuentes ./fuentes
COPY lib ./lib
COPY marca ./marca
COPY fotos ./fotos
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3000 SITIO_DOMINIO=mullerhome.com.py
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s CMD ["node", "-e", "fetch('http://127.0.0.1:3000/').then(r => process.exit(r.ok ? 0 : 1), () => process.exit(1))"]
CMD ["node", "servidor.mjs"]
