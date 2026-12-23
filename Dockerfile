FROM dunglas/frankenphp:php8.5-alpine AS php-base

WORKDIR /app

# PHP 8.5 ships OPcache built into core, so it must not be passed to install-php-extensions.
RUN install-php-extensions \
    bcmath \
    exif \
    gd \
    intl \
    pcntl \
    pdo_mysql \
    pdo_pgsql \
    zip

RUN cp "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini"
COPY docker/php.ini /usr/local/etc/php/conf.d/99-custom.ini

FROM php-base AS vendor

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

COPY composer.json composer.lock ./
RUN composer install \
    --no-dev \
    --no-scripts \
    --no-autoloader \
    --prefer-dist \
    --no-interaction

COPY . .
RUN composer dump-autoload --optimize --no-dev --no-scripts

FROM node:24-alpine AS frontend

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY vite.config.js tailwind.config.js postcss.config.js jsconfig.json ./
COPY resources ./resources
# Needed by resources/js/app.js (ZiggyVue) and tailwind.config.js content scanning.
COPY --from=vendor /app/vendor/tightenco/ziggy ./vendor/tightenco/ziggy
COPY --from=vendor /app/vendor/laravel/framework/src/Illuminate/Pagination/resources/views ./vendor/laravel/framework/src/Illuminate/Pagination/resources/views

ARG VITE_APP_NAME="Portfolio"
ENV VITE_APP_NAME=${VITE_APP_NAME}

RUN npm run build

FROM php-base AS production

WORKDIR /app

COPY --from=vendor /app /app
COPY --from=frontend /app/public/build /app/public/build
COPY docker/Caddyfile /etc/caddy/Caddyfile
COPY docker/entrypoint.sh /usr/local/bin/entrypoint.sh

# Strip file capabilities (cap_net_bind_service) so restricted runtimes like Render can exec frankenphp on port 8000.
RUN cp /usr/local/bin/frankenphp /usr/local/bin/frankenphp.nocap \
    && mv /usr/local/bin/frankenphp.nocap /usr/local/bin/frankenphp \
    && chmod +x /usr/local/bin/frankenphp

RUN chmod +x /usr/local/bin/entrypoint.sh \
    && mkdir -p \
        storage/app/public \
        storage/framework/cache/data \
        storage/framework/sessions \
        storage/framework/views \
        storage/logs \
        bootstrap/cache \
    && php artisan package:discover --ansi \
    && chown -R www-data:www-data storage bootstrap/cache \
    && chmod -R 775 storage bootstrap/cache

ENV APP_ENV=production \
    APP_DEBUG=false \
    LOG_CHANNEL=stderr \
    PORT=8000 \
    SERVER_NAME=":8000"

EXPOSE 8000

ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]

