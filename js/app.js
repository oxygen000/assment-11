// https://solar-system-opendata-proxy.vercel.app/api/planets

var key = "bU7WaOFtMVnWeJGvbySkFHQt5WestD49c69xOgQa";
var api = "https://api.nasa.gov/planetary/apod";
var launchesApi = "https://lldev.thespacedevs.com/2.3.0/launches/upcoming/";

var app = [];
var planets = [];

// هنا الاول
loadAPOD();
async function loadAPOD(date) {
  var url = api + `?api_key=${key} `;

  if (date) {
    url += `&date=${date}`;
  }

  var container = document.getElementById("apod-image-container");
  var loader = document.getElementById("apod-loading");
  var image = document.getElementById("apod-image");

  loader.classList.remove("hidden");
  image.classList.add("hidden");
  image.src = "";

  fetch(url)
    .then(function (e) {
      return e.json();
    })
    .then(function (data) {
      var dateText = new Date(data.date).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });

      document.getElementById(
        "apod-date"
      ).textContent = `Astronomy Picture of the Day - ${dateText}`;

      document.getElementById("apod-title").textContent = data.title;
      document.getElementById("apod-explanation").textContent =
        data.explanation;
      document.getElementById("apod-date-detail").textContent = data.date;
      document.getElementById("apod-date-info").textContent = data.date;
      document.getElementById("apod-media-type").textContent = data.media_type;

      if (data.media_type === "image") {
        image.src = data.url;
        image.alt = data.title;

        image.onload = function () {
          loader.classList.add("hidden");
          image.classList.remove("hidden");
        };

        image.onerror = function () {
          loader.innerHTML = "❌ Failed to load image";
        };
      } else if (data.media_type === "video") {
        loader.classList.add("hidden");
        container.innerHTML = `<iframe src="${data.url}" class="w-full h-full" allowfullscreen></iframe>`;
      }
    })

    .catch(function (error) {
      console.log("Error:", error);
      loader.innerHTML = "⚠️ Failed to load data";
    });
}
// هنا الاول

// هنا الكوكب
loadPlanets();
async function loadPlanets() {
  try {
    var response = await fetch(
      "https://solar-system-opendata-proxy.vercel.app/api/planets"
    );
    var data = await response.json();

    var planetsList = [];
    for (var i = 0; i < data.bodies.length; i++) {
      if (data.bodies[i].isPlanet === true) {
        planetsList.push(data.bodies[i]);
      }
    }

    app = planetsList;

    drawPlanetsGrid();
    drawComparisonTable();

    var earth = null;
    for (var i = 0; i < app.length; i++) {
      if (app[i].englishName.toLowerCase() === "earth") {
        earth = app[i];
        break;
      }
    }

    if (earth) {
      showPlanetDetails(earth);
    }
  } catch (error) {
    console.error("Error fetching planets data:", error);

    var grid = document.getElementById("planets-grid");
    if (grid) {
      grid.innerHTML = `
                <div class="col-span-full text-center py-8">
                    <i class="fas fa-exclamation-triangle text-red-400 text-4xl mb-4"></i>
                    <p class="text-slate-400">Failed to load planets data. Please try again later.</p>
                </div>
            `;
    }
  }
}
function drawPlanetsGrid() {
  var grid = document.getElementById("planets-grid");
  if (!grid) return;

  var colors = {
    mercury: "#eab308",
    venus: "#f97316",
    earth: "#3b82f6",
    mars: "#ef4444",
    jupiter: "#fb923c",
    saturn: "#facc15",
    uranus: "#06b6d4",
    neptune: "#2563eb",
  };

  var images = {
    mercury: "./img/mercury.png",
    venus: "./img/venus.png",
    earth: "./img/earth.png",
    mars: "./img/mars.png",
    jupiter: "./img/jupiter.png",
    saturn: "./img/saturn.png",
    uranus: "./img/uranus.png",
    neptune: "./img/neptune.png",
  };

  var html = "";

  for (var i = 0; i < app.length; i++) {
    var planet = app[i];
    var name = planet.englishName.toLowerCase();
    var color = colors[name] || "#64748b";
    var img = images[name] || "";
    var distance = (planet.semimajorAxis / 1495978707e-1).toFixed(2);

    html += `
            <div class="planet-card bg-slate-800/50 border border-slate-700 rounded-2xl p-4 transition-all cursor-pointer group" 
                 data-planet-id="${planet.id}" 
                 style="--planet-color: ${color}" 
                 onmouseover="this.style.borderColor='${color}80'" 
                 onmouseout="this.style.borderColor='#334155'">
                <div class="relative mb-3 h-24 flex items-center justify-center">
                    <img class="w-20 h-20 object-contain group-hover:scale-110 transition-transform" 
                         src="${img}" 
                         alt="${planet.englishName}" />
                </div>
                <h4 class="font-semibold text-center text-sm">${planet.englishName}</h4>
                <p class="text-xs text-slate-400 text-center">${distance} AU</p>
            </div>
        `;
  }

  grid.innerHTML = html;

  var planetCards = document.querySelectorAll(".planet-card");
  for (var i = 0; i < planetCards.length; i++) {
    planetCards[i].addEventListener("click", function () {
      var id = this.dataset.planetId;
      var selectedPlanet = null;
      for (var i = 0; i < app.length; i++) {
        if (app[i].id === id) {
          selectedPlanet = app[i];
          break;
        }
      }
      if (selectedPlanet) {
        showPlanetDetails(selectedPlanet);
      }
    });
  }
}

function drawComparisonTable() {
  var table = document.getElementById("planet-comparison-tbody");
  if (!table) return;

  var colors = {
    mercury: "#6b7280",
    venus: "#fb923c",
    earth: "#3b82f6",
    mars: "#ef4444",
    jupiter: "#fdba74",
    saturn: "#fde047",
    uranus: "#22d3ee",
    neptune: "#2563eb",
  };

  var earth = null;
  for (var i = 0; i < app.length; i++) {
    if (app[i].englishName.toLowerCase() == "earth") {
      earth = app[i];
      break;
    }
  }

  var earthMass = 1;
  if (earth && earth.mass) {
    earthMass = earth.mass.massValue * Math.pow(10, earth.mass.massExponent);
  }

  var html = "";

  for (var i = 0; i < app.length; i++) {
    var planet = app[i];
    var name = planet.englishName.toLowerCase();
    var color = colors[name] || "slate-500";

    var distance = (planet.semimajorAxis / 1495978707e-1).toFixed(2);
    var diameter = (planet.meanRadius * 2).toFixed(0);
    var mass = planet.mass
      ? planet.mass.massValue * Math.pow(10, planet.mass.massExponent)
      : 0;
    var relativeMass = (mass / earthMass).toFixed(3);

    var orbitText = planet.sideralOrbit.toFixed(0);
    if (planet.sideralOrbit > 365) {
      orbitText = (planet.sideralOrbit / 365.25).toFixed(1) + " years";
    } else {
      orbitText = orbitText + " days";
    }

    var moons = planet.moons ? planet.moons.length : 0;

    var type = "Terrestrial";
    var badgeBg = "#f9731680";
    var badgeColor = "#fb923c";

    if (name == "jupiter" || name == "saturn") {
      type = "Gas Giant";
      badgeBg = "#a855f780";
      badgeColor = "#c084fc";
    }

    if (name == "uranus" || name == "neptune") {
      type = "Ice Giant";
      badgeBg = "#3b82f680";
      badgeColor = "#60a5fa";
    }

    var rowClass = "hover:bg-slate-800/30 transition-colors";
    if (name == "earth") rowClass += " bg-blue-500/5";

    html += `
            <tr class="${rowClass}">
                <td class="px-4 md:px-6 py-3 md:py-4 sticky left-0 bg-slate-800 z-10">
                    <div class="flex items-center space-x-2 md:space-x-3">
                        <div class="w-6 h-6 md:w-8 md:h-8 rounded-full flex-shrink-0" style="background-color: ${color}"></div>
                        <span class="font-semibold text-sm md:text-base whitespace-nowrap">${
                          planet.englishName
                        }</span>
                    </div>
                </td>
                <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">${distance}</td>
                <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">${parseInt(
                  diameter
                ).toLocaleString()}</td>
                <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">${relativeMass}</td>
                <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">${orbitText}</td>
                <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">${moons}</td>
                <td class="px-4 md:px-6 py-3 md:py-4 whitespace-nowrap">
                    <span class="px-2 py-1 rounded text-xs" style="background-color: ${badgeBg}; color: ${badgeColor}">
                        ${type}
                    </span>
                </td>
            </tr>
        `;
  }

  table.innerHTML = html;
}

function showPlanetDetails(planet) {
  var name = planet.englishName.toLowerCase();

  var images = {
    mercury: "./img/mercury.png",
    venus: "./img/venus.png",
    earth: "./img/earth.png",
    mars: "./img/mars.png",
    jupiter: "./img/jupiter.png",
    saturn: "./img/saturn.png",
    uranus: "./img/uranus.png",
    neptune: "./img/neptune.png",
  };

  var imgEl = document.getElementById("planet-detail-image");
  if (imgEl) {
    imgEl.src = images[name] || "";
    imgEl.alt = planet.englishName;
  }

  var nameEl = document.getElementById("planet-detail-name");
  if (nameEl) nameEl.textContent = planet.englishName;

  var descEl = document.getElementById("planet-detail-description");
  if (descEl) descEl.textContent = getPlanetDescription(planet); // دالة تولد وصف الكوكب

  var distance = (planet.semimajorAxis / 1e6).toFixed(1);
  var radius = planet.meanRadius ? planet.meanRadius.toFixed(0) : "N/A";
  var mass = planet.mass
    ? planet.mass.massValue + " × 10^" + planet.mass.massExponent
    : "N/A";
  var density = planet.density ? planet.density.toFixed(2) : "N/A";
  var orbit = planet.sideralOrbit ? planet.sideralOrbit.toFixed(2) : "N/A";
  var rotation = planet.sideralRotation
    ? planet.sideralRotation.toFixed(2)
    : "N/A";
  var moons = planet.moons ? planet.moons.length : 0;
  var gravity = planet.gravity ? planet.gravity.toFixed(2) : "N/A";

  var elMap = {
    distance: "planet-distance",
    radius: "planet-radius",
    mass: "planet-mass",
    density: "planet-density",
    orbit: "planet-orbital-period",
    rotation: "planet-rotation",
    moons: "planet-moons",
    gravity: "planet-gravity",
    discoverer: "planet-discoverer",
    discoveryDate: "planet-discovery-date",
    bodyType: "planet-body-type",
    volume: "planet-volume",
    perihelion: "planet-perihelion",
    aphelion: "planet-aphelion",
    eccentricity: "planet-eccentricity",
    inclination: "planet-inclination",
    axialTilt: "planet-axial-tilt",
    avgTemp: "planet-temp",
    escape: "planet-escape",
  };

  var elements = {};
  for (var key in elMap) {
    elements[key] = document.getElementById(elMap[key]);
  }

  if (elements.distance) elements.distance.textContent = distance + "M km";
  if (elements.radius) elements.radius.textContent = radius + " km";
  if (elements.mass) elements.mass.textContent = mass + " kg";
  if (elements.density) elements.density.textContent = density + " g/cm³";
  if (elements.orbit)
    elements.orbit.textContent = orbit === "N/A" ? "N/A" : orbit + " days";
  if (elements.rotation)
    elements.rotation.textContent =
      rotation === "N/A" ? "N/A" : rotation + " hours";
  if (elements.moons) elements.moons.textContent = moons;
  if (elements.gravity)
    elements.gravity.textContent =
      gravity === "N/A" ? "N/A" : gravity + " m/s²";

  if (elements.discoverer)
    elements.discoverer.textContent =
      planet.discoveredBy || "Known since antiquity";
  if (elements.discoveryDate)
    elements.discoveryDate.textContent =
      planet.discoveryDate || "Ancient times";
  if (elements.bodyType)
    elements.bodyType.textContent = planet.bodyType || "Planet";
  if (elements.volume)
    elements.volume.textContent = planet.vol
      ? planet.vol.volValue + " × 10^" + planet.vol.volExponent + " km³"
      : "N/A";
  if (elements.perihelion)
    elements.perihelion.textContent = planet.perihelion
      ? (planet.perihelion / 1e6).toFixed(1) + "M km"
      : "N/A";
  if (elements.aphelion)
    elements.aphelion.textContent = planet.aphelion
      ? (planet.aphelion / 1e6).toFixed(1) + "M km"
      : "N/A";
  if (elements.eccentricity)
    elements.eccentricity.textContent = planet.eccentricity
      ? planet.eccentricity.toFixed(5)
      : "N/A";
  if (elements.inclination)
    elements.inclination.textContent = planet.inclination
      ? planet.inclination.toFixed(2) + "°"
      : "N/A";
  if (elements.axialTilt)
    elements.axialTilt.textContent = planet.axialTilt
      ? planet.axialTilt.toFixed(2) + "°"
      : "N/A";
  if (elements.avgTemp)
    elements.avgTemp.textContent = planet.avgTemp
      ? planet.avgTemp + "°C"
      : "N/A";
  if (elements.escape)
    elements.escape.textContent = planet.escape
      ? (planet.escape / 1e3).toFixed(2) + " km/s"
      : "N/A";

  var facts = getPlanetFacts(planet);
  var factsEl = document.getElementById("planet-facts");
  if (factsEl) {
    factsEl.innerHTML = facts
      .map(function (f) {
        return `
                <li class="flex items-start">
                    <i class="fas fa-check text-green-400 mt-1 mr-2"></i>
                    <span class="text-slate-300">${f}</span>
                </li>
            `;
      })
      .join("");
  }
}
function getPlanetDescription(planet) {
  var name = planet.englishName.toLowerCase();

  if (name === "earth") {
    return `Earth is the third planet from the Sun and the only astronomical object known to harbor life. About 29% of Earth's surface is land consisting of continents and islands. The remaining 71% is covered with water.`;
  } else if (name === "mars") {
    return `Mars is the fourth planet from the Sun and the second-smallest planet in the Solar System. Named after the Roman god of war, it is often referred to as the "Red Planet" due to its reddish appearance.`;
  } else if (name === "jupiter") {
    return `Jupiter is the fifth planet from the Sun and the largest in the Solar System. It is a gas giant with a mass one-thousandth that of the Sun, but two-and-a-half times that of all the other planets combined.`;
  } else if (name === "saturn") {
    return `Saturn is the sixth planet from the Sun and the second-largest in the Solar System. It is a gas giant with an average radius about nine times that of Earth, and is best known for its extensive ring system.`;
  } else if (name === "venus") {
    return `Venus is the second planet from the Sun. It is named after the Roman goddess of love and beauty. As the second-brightest natural object in the night sky after the Moon, Venus can cast shadows.`;
  } else if (name === "mercury") {
    return `Mercury is the smallest planet in the Solar System and the closest to the Sun. Its orbit around the Sun takes 87.97 Earth days, the shortest of all the planets in the Solar System.`;
  } else if (name === "uranus") {
    return `Uranus is the seventh planet from the Sun. It has the third-largest planetary radius and fourth-largest planetary mass in the Solar System. Uranus is unique in that it rotates on its side.`;
  } else if (name === "neptune") {
    return `Neptune is the eighth and farthest known planet from the Sun in the Solar System. It is the fourth-largest planet by diameter and the third-most-massive planet.`;
  } else {
    return `${planet.englishName} is a fascinating celestial body in our Solar System with unique characteristics.`;
  }
}

function getPlanetFacts(planet) {
  var facts = [];

  if (planet.mass) {
    facts.push(
      `Mass: ${planet.mass.massValue} × 10^${planet.mass.massExponent} kg`
    );
  }

  if (planet.gravity) {
    facts.push(`Surface gravity: ${planet.gravity} m/s²`);
  }

  if (planet.density) {
    facts.push(`Density: ${planet.density} g/cm³`);
  }

  if (planet.axialTilt) {
    facts.push(`Axial tilt: ${planet.axialTilt}°`);
  }

  if (planet.discoveredBy) {
    facts.push(`Discovered by: ${planet.discoveredBy}`);
  }

  if (facts.length < 3) {
    if (planet.meanRadius) {
      facts.push(`Mean radius: ${planet.meanRadius.toFixed(0)} km`);
    }
    if (planet.moons) {
      facts.push(`Has ${planet.moons.length} moon(s)`);
    }
  }

  return facts.slice(0, 4);
}
// هنا الكوكب

// هنا المنشورات
loadLaunchesData();
async function loadLaunchesData() {
  try {
    var response = await fetch(`${launchesApi}?limit=10`);
    var data = await response.json();
    planets = data.results;

    var desktopCounter = document.getElementById("launches-count");
    var mobileCounter = document.getElementById("launches-count-mobile");

    if (desktopCounter) {
      desktopCounter.textContent = `${planets.length} Launches`;
    }

    if (mobileCounter) {
      mobileCounter.textContent = `${planets.length}`;
    }

    renderFeaturedLaunch();
    renderLaunches();
  } catch (error) {
    console.error("Error fetching launches data:", error);

    var featured = document.getElementById("featured-launch");
    var grid = document.getElementById("launches-grid");

    var errorHtml = `
            <div class="col-span-full text-center py-12">
                <i class="fas fa-exclamation-triangle text-red-400 text-5xl mb-4"></i>
                <p class="text-slate-400 text-lg">Failed to load launches data</p>
                <p class="text-slate-500 text-sm mt-2">Please try again later</p>
            </div>
        `;

    if (featured) featured.innerHTML = `${errorHtml}`;
    if (grid) grid.innerHTML = `${errorHtml}`;
  }
}

function renderFeaturedLaunch() {
  var featuredDiv = document.getElementById("featured-launch");
  if (!featuredDiv || planets.length === 0) return;

  var launch = planets[0];
  var launchDate = new Date(launch.net);
  var timeDiff = launchDate - new Date();
  var daysUntilLaunch = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));
  var dateString = launchDate.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  var timeString =
    launchDate.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "UTC",
    }) + " UTC";

  var statusColorMap = {
    Go: "green",
    Success: "green",
    TBD: "yellow",
    Hold: "red",
    TBC: "yellow",
  };
  var statusColor =
    statusColorMap[(launch.status && launch.status.abbrev) || "TBD"] || "blue";

  var imageUrl =
    (launch.image && launch.image.image_url) ||
    (launch.rocket &&
      launch.rocket.configuration &&
      launch.rocket.configuration.image_url) ||
    "";

  featuredDiv.innerHTML = `
        <div class="relative bg-slate-800/30 border border-slate-700 rounded-3xl overflow-hidden group hover:border-blue-500/50 transition-all">
            <div class="absolute inset-0 bg-linear-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div class="relative grid grid-cols-1 lg:grid-cols-2 gap-6 p-8">

                <div class="flex flex-col justify-between">
                    <div>
                        <div class="flex items-center gap-3 mb-4">
                            <span class="px-4 py-1.5 bg-blue-500/20 text-blue-400 rounded-full text-sm font-semibold flex items-center gap-2">
                                <i class="fas fa-star"></i>
                                Featured Launch
                            </span>
                            <span class="px-4 py-1.5 bg-${statusColor}-500/20 text-${statusColor}-400 rounded-full text-sm font-semibold">
                                ${
                                  (launch.status && launch.status.abbrev) ||
                                  "TBD"
                                }
                            </span>
                        </div>

                        <h3 class="text-3xl font-bold mb-3 leading-tight">${
                          launch.name
                        }</h3>

                        <div class="flex flex-col xl:flex-row xl:items-center gap-4 mb-6 text-slate-400">
                            <div class="flex items-center gap-2">
                                <i class="fas fa-building"></i>
                                <span>${
                                  (launch.launch_service_provider &&
                                    launch.launch_service_provider.name) ||
                                  "Unknown"
                                }</span>
                            </div>
                            <div class="flex items-center gap-2">
                                <i class="fas fa-rocket"></i>
                                <span>${
                                  (launch.rocket &&
                                    launch.rocket.configuration &&
                                    launch.rocket.configuration.name) ||
                                  "N/A"
                                }</span>
                            </div>
                        </div>

                        ${
                          daysUntilLaunch > 0
                            ? `
                        <div class="inline-flex items-center gap-3 px-6 py-3 bg-linear-to-r from-blue-500/20 to-purple-500/20 rounded-xl mb-6">
                            <i class="fas fa-clock text-2xl text-blue-400"></i>
                            <div>
                                <p class="text-2xl font-bold text-blue-400">${daysUntilLaunch}</p>
                                <p class="text-xs text-slate-400">Days Until Launch</p>
                            </div>
                        </div>
                        `
                            : ""
                        }

                        <div class="grid xl:grid-cols-2 gap-4 mb-6">
                            <div class="bg-slate-900/50 rounded-xl p-4">
                                <p class="text-xs text-slate-400 mb-1 flex items-center gap-2">
                                    <i class="fas fa-calendar"></i>
                                    Launch Date
                                </p>
                                <p class="font-semibold">${dateString}</p>
                            </div>
                            <div class="bg-slate-900/50 rounded-xl p-4">
                                <p class="text-xs text-slate-400 mb-1 flex items-center gap-2">
                                    <i class="fas fa-clock"></i>
                                    Launch Time
                                </p>
                                <p class="font-semibold">${timeString}</p>
                            </div>
                        </div>

                        <p class="text-slate-300 leading-relaxed mb-6">
                            ${
                              (launch.mission && launch.mission.description) ||
                              "Mission details will be available closer to launch date."
                            }
                        </p>
                    </div>

                    <div class="flex flex-col md:flex-row gap-3">
                        <button class="flex-1 self-start md:self-center px-6 py-3 bg-blue-500 rounded-xl hover:bg-blue-600 transition-colors font-semibold flex items-center justify-center gap-2">
                            <i class="fas fa-info-circle"></i>
                            View Full Details
                        </button>
                    </div>
                </div>

                <div class="relative">
                    ${
                      imageUrl
                        ? `
                    <div class="relative h-full min-h-[400px] rounded-2xl overflow-hidden bg-slate-900/50">
                        <img src="${imageUrl}" alt="${launch.name}" class="w-full h-full object-cover" 
                             onerror="this.onerror=null; this.src='/images/launch-placeholder.png';" />
                    </div>
                    `
                        : `
                    <div class="flex items-center justify-center h-full min-h-[400px] bg-slate-900/50 rounded-2xl">
                        <div class="text-center">
                            <i class="fas fa-rocket text-6xl text-slate-700 mb-4"></i>
                            <p class="text-slate-500">No image available</p>
                        </div>
                    </div>
                    `
                    }
                </div>
            </div>
        </div>
    `;
}

function renderLaunches() {
  var launchesGrid = document.getElementById("launches-grid");
  if (!launchesGrid || planets.length === 0) return;

  var launchesList = planets.slice(1, 10);

  var html = launchesList
    .map(function (launch) {
      var status = launch.status ? launch.status.abbrev : "TBD";
      var statusColorMap = {
        Go: "green",
        Success: "green",
        TBD: "yellow",
        Hold: "red",
        TBC: "yellow",
      };
      var statusColor = statusColorMap[status] || "blue";

      var image = launch.image ? launch.image.thumbnail_url : "";

      var launchDate = new Date(launch.net);
      var dateStr = launchDate.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
      var timeStr =
        launchDate.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          timeZone: "UTC",
        }) + " UTC";

      var provider =
        (launch.launch_service_provider &&
          launch.launch_service_provider.name) ||
        "Unknown";
      var rocketName =
        (launch.rocket &&
          launch.rocket.configuration &&
          launch.rocket.configuration.name) ||
        "N/A";
      var location =
        (launch.pad && launch.pad.location && launch.pad.location.name) ||
        "Unknown";

      return `
            <div class="bg-slate-800/50 border border-slate-700 rounded-2xl overflow-hidden hover:border-blue-500/30 transition-all group cursor-pointer">
                ${
                  image
                    ? `
                <div class="relative h-48 overflow-hidden bg-slate-900/50">
                    <img src="${image}" alt="${launch.name}" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
                         onerror="this.onerror=null; this.src='/images/launch-placeholder.png';" />
                    <div class="absolute top-3 right-3">
                        <span class="px-3 py-1 bg-${statusColor}-500/90 text-white backdrop-blur-sm rounded-full text-xs font-semibold">
                            ${status}
                        </span>
                    </div>
                </div>
                `
                    : `
                <div class="relative h-48 bg-slate-900/50 flex items-center justify-center">
                    <i class="fas fa-rocket text-5xl text-slate-700"></i>
                    <div class="absolute top-3 right-3">
                        <span class="px-3 py-1 bg-${statusColor}-500/90 text-white backdrop-blur-sm rounded-full text-xs font-semibold">
                            ${status}
                        </span>
                    </div>
                </div>
                `
                }
                
                <div class="p-5">
                    <div class="mb-3">
                        <h4 class="font-bold text-lg mb-2 line-clamp-2 group-hover:text-blue-400 transition-colors">
                            ${launch.name}
                        </h4>
                        <p class="text-sm text-slate-400 flex items-center gap-2">
                            <i class="fas fa-building text-xs"></i>
                            ${provider}
                        </p>
                    </div>
                    
                    <div class="space-y-2 mb-4">
                        <div class="flex items-center gap-2 text-sm">
                            <i class="fas fa-calendar text-slate-500 w-4"></i>
                            <span class="text-slate-300">${dateStr}</span>
                        </div>
                        <div class="flex items-center gap-2 text-sm">
                            <i class="fas fa-clock text-slate-500 w-4"></i>
                            <span class="text-slate-300">${timeStr}</span>
                        </div>
                        <div class="flex items-center gap-2 text-sm">
                            <i class="fas fa-rocket text-slate-500 w-4"></i>
                            <span class="text-slate-300">${rocketName}</span>
                        </div>
                        <div class="flex items-center gap-2 text-sm">
                            <i class="fas fa-map-marker-alt text-slate-500 w-4"></i>
                            <span class="text-slate-300 line-clamp-1">${location}</span>
                        </div>
                    </div>
                    
                    <div class="flex items-center gap-2 pt-4 border-t border-slate-700">
                        <button class="flex-1 px-4 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors text-sm font-semibold">
                            Details
                        </button>
                        <button class="px-3 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors">
                            <i class="far fa-heart"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    })
    .join("");

  // وضع HTML داخل العنصر
  launchesGrid.innerHTML = html;
}

// هنا المنشورات

DateInput();
function DateInput() {
  var e = document.getElementById("apod-date-input");
  if (!e) {
    console.error("Date input not found");
    return;
  }

  var n = e.closest(".date-input-wrapper");
  var a = document.getElementById("load-date-btn");
  var s = document.getElementById("today-apod-btn");

  if (!n || !a || !s) {
    console.error("Date input elements not found", {
      dateWrapper: n,
      loadBtn: a,
      todayBtn: s,
    });
    return;
  }

  var t = c(new Date());
  e.max = t;
  e.value = t;

  var i = function (l) {
    if (l) {
      var d = new Date(l + "T00:00:00").toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
      n.setAttribute("data-date", d);
    } else {
      n.setAttribute("data-date", "Select a date");
    }
  };

  i(t);

  e.addEventListener("change", function () {
    i(e.value);
  });

  a.addEventListener("click", function () {
    var l = e.value;
    if (l) B(l);
  });

  s.addEventListener("click", function () {
    e.value = t;
    i(t);
    B(null);
  });

  e.addEventListener("keypress", function (l) {
    if (l.key === "Enter") {
      var r = e.value;
      if (r) B(r);
    }
  });

  function c(l) {
    var r = l.getFullYear();
    var d = String(l.getMonth() + 1).padStart(2, "0");
    var u = String(l.getDate()).padStart(2, "0");
    return r + "-" + d + "-" + u;
  }
}
Navigation();
function Navigation() {
  var e = document.querySelectorAll(".nav-link"),
    n = document.querySelectorAll(".app-section");
  function a(s) {
    n.forEach((t) => {
      t.classList.add("hidden");
    }),
      document.querySelectorAll(`[data-section="${s}"]`).forEach((t) => {
        t.classList.remove("hidden");
      }),
      e.forEach((t) => {
        t.dataset.section === s
          ? (t.classList.remove("text-slate-300", "hover:bg-slate-800"),
            t.classList.add("bg-blue-500/10", "text-blue-400"))
          : (t.classList.remove("bg-blue-500/10", "text-blue-400"),
            t.classList.add("text-slate-300", "hover:bg-slate-800"));
      }),
      window.scrollTo(0, 0);
  }
  e.forEach((s) => {
    s.addEventListener("click", function (o) {
      o.preventDefault();
      var t = this.dataset.section;
      a(t), closeSidebar();
    });
  }),
    a("today-in-space");
}
Sidebar();
function Sidebar() {
  var e = document.getElementById("sidebar"),
    n = document.getElementById("sidebar-toggle");
  var a = null;
  if (!e || !n) return;
  function s() {
    e.classList.add("sidebar-open"),
      a ||
        ((a = document.createElement("div")),
        (a.className = "sidebar-overlay"),
        a.addEventListener("click", o),
        document.body.appendChild(a));
  }
  function o() {
    e.classList.remove("sidebar-open"), a && (a.remove(), (a = null));
  }
  n.addEventListener("click", (t) => {
    t.preventDefault(),
      t.stopPropagation(),
      e.classList.contains("sidebar-open") ? o() : s();
  }),
    (window.closeSidebar = o);
}
