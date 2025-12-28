#!/bin/bash
ng build --base-href /constellations/ && \
sudo rm -rf /var/www/constellations/* && \
sudo cp -r dist/constellations/browser/* /var/www/constellations/ && \
sudo chown -R www-data:www-data /var/www/constellations && \
sudo systemctl reload nginx && \
echo "constellations deployed successfully!"
