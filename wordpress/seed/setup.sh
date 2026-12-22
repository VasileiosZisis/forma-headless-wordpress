#!/bin/sh
set -eu

if ! wp core is-installed; then
  wp core install --url="$WORDPRESS_URL" --title="FORMA" \
    --admin_user="$WP_ADMIN_USER" --admin_password="$WP_ADMIN_PASSWORD" \
    --admin_email="$WP_ADMIN_EMAIL" --skip-email
  wp option update blog_public 0
  wp rewrite structure '/%postname%/'
  for sample in 'post:hello-world' 'page:sample-page'; do
    id="$(wp post list --post_type="${sample%:*}" --name="${sample#*:}" --field=ID)"
    if [ -n "$id" ]; then wp post delete "$id" --force; fi
  done
fi

if ! wp plugin is-installed advanced-custom-fields; then
  wp plugin install advanced-custom-fields
fi
wp plugin activate advanced-custom-fields forma-content
wp eval-file /seed/seed.php
