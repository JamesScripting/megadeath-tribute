# syntax=docker/dockerfile:1

# Fetch the ignored media assets with the project's existing make target.
FROM alpine:3.20 AS media
RUN apk add --no-cache make curl ffmpeg
WORKDIR /build
COPY Makefile ./
RUN make media

# The app itself stays vanilla; nginx only serves the files over HTTP.
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/nginx.conf
COPY index.html landing.html history.html script.js style.css history.css history.js /usr/share/nginx/html/
COPY --from=media /build/media /usr/share/nginx/html/media
EXPOSE 8080
