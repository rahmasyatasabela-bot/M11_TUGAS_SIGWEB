// ======================
// INITIAL MAP
// ======================

var map = L.map("map").setView([37.8, -96], 4);

// Basemap
L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: "© OpenStreetMap",
}).addTo(map);

// ======================
// WMS LAYER
// ======================

var wmsLayer = L.tileLayer
  .wms("https://ahocevar.com/geoserver/wms", {
    layers: "topp:states",
    format: "image/png",
    transparent: true,
  })
  .addTo(map);

// ======================
// GET FEATURE INFO WMS
// ======================

map.on("click", function (e) {
  var url =
    "https://ahocevar.com/geoserver/wms" +
    "?service=WMS" +
    "&version=1.1.1" +
    "&request=GetFeatureInfo" +
    "&layers=topp:states" +
    "&query_layers=topp:states" +
    "&styles=" +
    "&bbox=" +
    map.getBounds().toBBoxString() +
    "&feature_count=1" +
    "&height=" +
    map.getSize().y +
    "&width=" +
    map.getSize().x +
    "&info_format=text/html" +
    "&srs=EPSG:4326" +
    "&x=" +
    Math.floor(e.containerPoint.x) +
    "&y=" +
    Math.floor(e.containerPoint.y);

  fetch(url)
    .then((response) => response.text())
    .then((html) => {
      L.popup().setLatLng(e.latlng).setContent(html).openOn(map);
    });
});

// ======================
// WFS LAYER
// ======================

var geojsonLayer;

function loadWFS(filterValue = "") {
  if (geojsonLayer) {
    map.removeLayer(geojsonLayer);
  }

  fetch("https://ahocevar.com/geoserver/wfs?" + "service=WFS&" + "version=1.1.0&" + "request=GetFeature&" + "typeName=topp:states&" + "outputFormat=application/json")
    .then((response) => response.json())

    .then((data) => {
      if (filterValue !== "") {
        data.features = data.features.filter((feature) => feature.properties.STATE_NAME === filterValue);
      }

      geojsonLayer = L.geoJSON(data, {
        style: {
          color: "#ff7800",
          weight: 2,
          fillOpacity: 0.3,
        },

        onEachFeature: function (feature, layer) {
          layer.bindPopup(`
                    <h3>${feature.properties.STATE_NAME}</h3>

                    <b>Populasi:</b>
                    ${feature.properties.PERSONS}
                    <br>

                    <b>Luas:</b>
                    ${feature.properties.LAND_KM}
                `);
        },
      }).addTo(map);
    });
}

loadWFS();

// ======================
// TOGGLE LAYER
// ======================

document.getElementById("toggleWMS").addEventListener("change", function () {
  if (this.checked) {
    map.addLayer(wmsLayer);
  } else {
    map.removeLayer(wmsLayer);
  }
});

document.getElementById("toggleWFS").addEventListener("change", function () {
  if (this.checked) {
    map.addLayer(geojsonLayer);
  } else {
    map.removeLayer(geojsonLayer);
  }
});

// ======================
// FILTER
// ======================

document.getElementById("stateFilter").addEventListener("change", function () {
  loadWFS(this.value);
});
