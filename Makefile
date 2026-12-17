# Dev convenience commands; the site itself has no build step.
# `make media` requires curl (photos) and ffmpeg (poster frames). Sources: MEDIA_CREDITS.md.

.DEFAULT_GOAL := help
.PHONY: help media start stop
.DELETE_ON_ERROR:

MEDIA := media
APP_URL := http://127.0.0.1:8080
CURL := curl --fail --location --retry 3 --retry-delay 2 --connect-timeout 15 --user-agent 'megadeth-tribute-media-fetch/1.0 (local development)'
FFMPEG := ffmpeg -hide_banner -loglevel error

help: ## Show available commands (default)
	@echo "Available commands:"
	@grep -E '^[a-zA-Z_-]+:.*## ' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*## "}; {printf "  make %-6s %s\n", $$1, $$2}'

media: $(MEDIA)/photo-1.jpg $(MEDIA)/photo-2.jpg $(MEDIA)/photo-3.jpg $(MEDIA)/photo-4.jpg $(MEDIA)/photo-5.jpg $(MEDIA)/video-1.jpg $(MEDIA)/video-2.jpg $(MEDIA)/video-3.jpg $(MEDIA)/video-4.jpg ## Download media assets (requires curl and ffmpeg)

start: ## Build and start the container, then show the URL
	docker compose up --build -d
	@curl --fail --silent --show-error --output /dev/null --retry 15 --retry-delay 1 --retry-all-errors $(APP_URL)/
	@echo "Megadeth tribute running at $(APP_URL)"

stop: ## Stop and remove the container
	docker compose down
	@echo "Megadeth tribute stopped"

# Wikimedia Commons photos (1920px, except the wider OST Fest photo at 1600px).
$(MEDIA)/photo-1.jpg:
	@mkdir -p $(@D)
	$(CURL) --output $@ 'https://commons.wikimedia.org/wiki/Special:FilePath/Megadeth_Live_at_The_O2_2018-06-16.jpg?width=1920'

$(MEDIA)/photo-2.jpg:
	@mkdir -p $(@D)
	$(CURL) --output $@ 'https://commons.wikimedia.org/wiki/Special:FilePath/Megadeth_Live-Norway_Rock_2010.jpg?width=1920'

$(MEDIA)/photo-3.jpg:
	@mkdir -p $(@D)
	$(CURL) --output $@ 'https://commons.wikimedia.org/wiki/Special:FilePath/Megadeth_Live_at_Brixton_Academy.JPG?width=1920'

$(MEDIA)/photo-4.jpg:
	@mkdir -p $(@D)
	$(CURL) --output $@ 'https://commons.wikimedia.org/wiki/Special:FilePath/Megadeth_live_at_download_festival_2022.jpg?width=1920'

$(MEDIA)/photo-5.jpg:
	@mkdir -p $(@D)
	$(CURL) --output $@ 'https://commons.wikimedia.org/wiki/Special:FilePath/Megadeth_live_in_Bucharest%2C_Romania_at_OST_Fest_%28June%2C_2012%29.jpg?width=1600'

# Poster frames from the Internet Archive streams at fixed timestamps.
$(MEDIA)/video-1.jpg:
	@mkdir -p $(@D)
	$(FFMPEG) -ss 88.4 -i 'https://archive.org/download/MEGADETH_Symphony_Of_Destruction_1992/MEGADETH_Symphony_Of_Destruction_1992.mp4' -frames:v 1 -q:v 2 -y $@

$(MEDIA)/video-2.jpg:
	@mkdir -p $(@D)
	$(FFMPEG) -ss 86.68 -i 'https://archive.org/download/MEGADETH_Peace_Sells_1986/MEGADETH_Peace_Sells_1986.mp4' -frames:v 1 -q:v 2 -y $@

$(MEDIA)/video-3.jpg:
	@mkdir -p $(@D)
	$(FFMPEG) -ss 87.88 -i 'https://archive.org/download/megadeth-wake-up-dead-1986-the-video-pool-uk-january-1988/Megadeth%20-%20Wake%20Up%20Dead%20%281986%29%20%28The%20Video%20Pool%20UK%20January%201988%29.mp4' -frames:v 1 -q:v 2 -y $@

$(MEDIA)/video-4.jpg:
	@mkdir -p $(@D)
	$(FFMPEG) -ss 106.66 -i 'https://archive.org/download/youtube--Cu4z06-yCs/-Cu4z06-yCs.mp4' -frames:v 1 -q:v 2 -y $@
