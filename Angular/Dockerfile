FROM node:22.20.0-alpine AS build
WORKDIR /app
COPY Angular/package.json Angular/package-lock.json ./
RUN npm ci
COPY Angular/ ./
RUN npm run build -- --configuration production

FROM nginx:1.27-alpine
COPY Angular/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/policy-app/browser/ /usr/share/nginx/html/
EXPOSE 80
