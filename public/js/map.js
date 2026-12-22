const mapContainer = document.getElementById("map");

if (mapContainer) {
    function showMapError() {
        mapContainer.textContent = "The map is temporarily unavailable.";
    }

    function initializeMap() {
        try {
            const lng = Number(mapContainer.dataset.lng);
            const lat = Number(mapContainer.dataset.lat);
            const coordinates = [lng, lat];
            if (!mapContainer.dataset.mapToken || !mapContainer.dataset.lng || !mapContainer.dataset.lat ||
                !coordinates.every(Number.isFinite)) {
                showMapError();
                return;
            }
            mapboxgl.accessToken = mapContainer.dataset.mapToken;
            const map = new mapboxgl.Map({ container: mapContainer, center: coordinates, zoom: 14 });
            const markerElement = document.createElement("div");
            markerElement.className = "marker";

            const popup = document.createElement("div");
            const heading = document.createElement("h3");
            heading.textContent = mapContainer.dataset.location;
            const description = document.createElement("p");
            description.textContent = "Full address provided after booking.";
            popup.append(heading, description);

            new mapboxgl.Marker(markerElement)
                .setLngLat(coordinates)
                .setPopup(new mapboxgl.Popup({ offset: 25 }).setDOMContent(popup))
                .addTo(map);
        } catch {
            showMapError();
        }
    }

    function loadMapbox() {
        const stylesheet = document.createElement("link");
        stylesheet.rel = "stylesheet";
        stylesheet.href = "https://api.mapbox.com/mapbox-gl-js/v3.18.1/mapbox-gl.css";
        const script = document.createElement("script");
        script.src = "https://api.mapbox.com/mapbox-gl-js/v3.18.1/mapbox-gl.js";

        const load = element => new Promise((resolve, reject) => {
            element.addEventListener("load", resolve, { once: true });
            element.addEventListener("error", reject, { once: true });
            document.head.append(element);
        });
        Promise.all([load(stylesheet), load(script)]).then(initializeMap).catch(showMapError);
    }

    if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver(entries => {
            if (entries.some(entry => entry.isIntersecting)) {
                observer.disconnect();
                loadMapbox();
            }
        }, { rootMargin: "200px" });
        observer.observe(mapContainer);
    } else {
        loadMapbox();
    }
}
