(function () {
  "use strict";

  var header = document.getElementById("siteHeader");
  var navToggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("mainNav");
  var dropdownItem = document.querySelector(".has-dropdown");
  var dropdownBtn = document.querySelector(".dropdown-toggle");

  /* ---------- Pindahkan tombol tema ke luar menu burger ---------- */
  var headerInner = header.querySelector(".header-inner");
  var themeBtnEl = document.getElementById("themeToggle");
  if (headerInner && themeBtnEl) {
    var themeLi = themeBtnEl.closest("li");
    var kanan = document.createElement("div");
    kanan.className = "header-right";
    headerInner.appendChild(kanan);
    kanan.appendChild(nav);
    kanan.appendChild(themeBtnEl);
    kanan.appendChild(navToggle);
    if (themeLi) themeLi.remove();
  }

  /* ---------- Tandai menu aktif berdasarkan nama file ---------- */
  var current = location.pathname.split("/").pop() || "index.html";
  var contentPages = [
    "artikel.html",
    "baca.html",
    "live-streaming.html",
    "podcast.html",
    "poster.html",
    "infografis.html",
  ];

  document.querySelectorAll(".main-nav a").forEach(function (a) {
    if (a.getAttribute("href") === current) {
      a.classList.add("active");
      a.setAttribute("aria-current", "page");
    }
  });
  if (dropdownBtn && contentPages.indexOf(current) !== -1) {
    dropdownBtn.classList.add("active");
  }

  /* ---------- Mode gelap / terang ---------- */
  var root = document.documentElement;
  var themeBtn = document.getElementById("themeToggle");

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    if (themeBtn) {
      themeBtn.setAttribute("aria-pressed", String(theme === "dark"));
    }
  }

  applyTheme(root.getAttribute("data-theme") || "light");

  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      try {
        localStorage.setItem("theme", next);
      } catch (e) {}
    });
  }

  /* ---------- Menu mobile ---------- */
  function closeMenu() {
    navToggle.classList.remove("open");
    nav.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
    dropdownItem.classList.remove("open");
    dropdownBtn.setAttribute("aria-expanded", "false");
  }

  navToggle.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    navToggle.classList.toggle("open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    if (open) header.classList.remove("is-hidden");
  });

  /* ---------- Dropdown (klik / sentuh) ---------- */
  dropdownBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    var open = dropdownItem.classList.toggle("open");
    dropdownBtn.setAttribute("aria-expanded", String(open));
  });

  document.addEventListener("click", function (e) {
    if (!dropdownItem.contains(e.target)) {
      dropdownItem.classList.remove("open");
      dropdownBtn.setAttribute("aria-expanded", "false");
    }
    if (!header.contains(e.target)) closeMenu();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeMenu();
  });

  window.addEventListener("resize", function () {
    if (window.innerWidth > 820) closeMenu();
  });

  /* ---------- Header: sembunyi saat scroll turun, muncul saat scroll naik ---------- */
  var lastY = window.pageYOffset;
  var ticking = false;
  var THRESHOLD = 6;

  function onScroll() {
    var y = Math.max(window.pageYOffset, 0);
    var menuOpen =
      nav.classList.contains("open") || dropdownItem.classList.contains("open");

    if (Math.abs(y - lastY) > THRESHOLD) {
      if (y > lastY && y > header.offsetHeight && !menuOpen) {
        header.classList.add("is-hidden");
      } else if (y < lastY) {
        header.classList.remove("is-hidden");
      }
      lastY = y;
    }
    if (y <= 0) header.classList.remove("is-hidden");
    ticking = false;
  }

  window.addEventListener(
    "scroll",
    function () {
      if (!ticking) {
        window.requestAnimationFrame(onScroll);
        ticking = true;
      }
    },
    { passive: true },
  );

  /* ---------- Kartu artikel (dipakai artikel.html dan index.html) ---------- */
  function cardHTML(a) {
    var foto = a.gambar || "gambar/artikel-" + a.id + ".jpg";
    return (
      '<a class="card" href="baca.html?id=' +
      a.id +
      '">' +
      '<div class="thumb ' +
      a.warna +
      '">' +
      '<img src="' +
      foto +
      '" alt="' +
      a.judul +
      '" loading="lazy" onerror="this.remove()">' +
      "</div>" +
      '<div class="card-body">' +
      '<span class="tag">' +
      a.kategori +
      "</span>" +
      "<h3>" +
      a.judul +
      "</h3>" +
      "<p>" +
      a.ringkasan +
      "</p>" +
      '<div class="meta">' +
      (a.penulis ? a.penulis + " · " : "") +
      a.tanggal +
      "</div>" +
      "</div>" +
      "</a>"
    );
  }

  /* Halaman Artikel: semua artikel */
  var grid = document.getElementById("articleGrid");
  if (grid && window.ARTICLES) {
    grid.innerHTML = ARTICLES.map(function (a) {
      return cardHTML(a);
    }).join("");
  }

  /* Halaman Muka: 3 artikel terbaru */
  var latest = document.getElementById("latestArticles");
  if (latest && window.ARTICLES) {
    latest.innerHTML = ARTICLES.slice(0, 3)
      .map(function (a) {
        return cardHTML(a);
      })
      .join("");
  }

  /* ---------- Halaman baca (baca.html) ---------- */
  var reader = document.getElementById("reader");
  if (reader && window.ARTICLES) {
    var id = new URLSearchParams(location.search).get("id");
    var idx = ARTICLES.findIndex(function (a) {
      return String(a.id) === id;
    });

    if (idx === -1) {
      document.title = "Artikel tidak ditemukan | Kreasi.Studio";
      reader.innerHTML =
        '<div class="reader-empty"><h1>Artikel tidak ditemukan</h1>' +
        "<p>Artikel yang Anda cari tidak tersedia atau tautannya keliru.</p>" +
        '<a class="btn" href="artikel.html">Kembali ke Artikel</a></div>';
    } else {
      var art = ARTICLES[idx];
      var prev = ARTICLES[idx - 1];
      var next = ARTICLES[idx + 1];
      var fotoArt = art.gambar || "gambar/artikel-" + art.id + ".jpg";

      document.title = art.judul + " | Kreasi.Studio";

      var body = "";
      var inList = false;
      art.isi.forEach(function (t) {
        var teks = t.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
        var isItem = t.indexOf("- ") === 0;

        if (isItem && !inList) {
          body += "<ul>";
          inList = true;
        }
        if (!isItem && inList) {
          body += "</ul>";
          inList = false;
        }

        if (isItem) body += "<li>" + teks.slice(2) + "</li>";
        else if (t.indexOf("## ") === 0)
          body += "<h2>" + teks.slice(3) + "</h2>";
        else body += "<p>" + teks + "</p>";
      });
      if (inList) body += "</ul>";

      reader.innerHTML =
        '<a class="reader-back" href="artikel.html">← Semua artikel</a>' +
        '<span class="tag">' +
        art.kategori +
        "</span>" +
        "<h1>" +
        art.judul +
        "</h1>" +
        '<div class="meta">' +
        (art.penulis ? art.penulis + " · " : "") +
        art.tanggal +
        "</div>" +
        '<div class="reader-cover thumb ' +
        art.warna +
        '">' +
        '<img src="' +
        fotoArt +
        '" alt="' +
        art.judul +
        '" onerror="this.remove()">' +
        "</div>" +
        '<div class="reader-body">' +
        body +
        "</div>" +
        '<nav class="reader-nav" aria-label="Artikel lainnya">' +
        (prev
          ? '<a class="prev" href="baca.html?id=' +
            prev.id +
            '"><small>← Sebelumnya</small>' +
            prev.judul +
            "</a>"
          : "") +
        (next
          ? '<a class="next" href="baca.html?id=' +
            next.id +
            '"><small>Berikutnya →</small>' +
            next.judul +
            "</a>"
          : "") +
        "</nav>";
    }
  }

  /* ---------- Bilah progres baca ---------- */
  var bar = document.getElementById("readProgress");
  if (bar) {
    window.addEventListener(
      "scroll",
      function () {
        var h = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.width =
          (h > 0 ? Math.min(100, (window.pageYOffset / h) * 100) : 0) + "%";
      },
      { passive: true },
    );
  }

  /* ---------- Galeri infografis (infografis.html) ---------- */
  var infoGrid = document.getElementById("infoGrid");
  if (infoGrid) {
    /* Urutan judul & nama infografis*/
    var JUDUL_INFOGRAFIS = [
      "Sulhan Alwi Rohman",
      "Syahda Aulia ",
      "Arin Siti Barkah",
      "Miranda Oktavia Ramadhani",
      "Destri Aura",
      "Zanira Nurul",
      "Yuli santika",
    ];
    var EKSTENSI = ["png", "jpg", "jpeg"];

    for (var n = 1; n <= JUDUL_INFOGRAFIS.length; n++) {
      (function (nomor) {
        var judul = JUDUL_INFOGRAFIS[nomor - 1];

        var fig = document.createElement("figure");
        fig.className = "info-item";

        var frame = document.createElement("a");
        frame.className = "info-frame g" + (((nomor - 1) % 6) + 1);
        frame.target = "_blank";
        frame.rel = "noopener";
        frame.setAttribute("aria-label", judul);

        var img = document.createElement("img");
        img.alt = judul;
        img.loading = "lazy";
        var urutan = 0;

        img.onload = function () {
          frame.href = img.src;
          frame.classList.add("ada");
        };
        img.onerror = function () {
          urutan++;
          if (urutan < EKSTENSI.length) {
            img.src = "gambar/infografis-" + nomor + "." + EKSTENSI[urutan];
          } else {
            img.remove(); /* tidak ada foto: tetap kotak warna */
          }
        };
        img.src = "gambar/infografis-" + nomor + "." + EKSTENSI[0];

        var cap = document.createElement("figcaption");
        cap.textContent = judul;

        frame.appendChild(img);
        fig.appendChild(frame);
        fig.appendChild(cap);
        infoGrid.appendChild(fig);
      })(n);
    }
  }

  /* ---------- Galeri poster + lightbox (poster.html) ---------- */
  var posterGrid = document.getElementById("posterGrid");
  if (posterGrid) {
    /* Urutan judul = nomor file: judul pertama untuk poster-1, dst. */
    var JUDUL_POSTER = [
      "Sulhan Alwi Rohman",
      "Zanira Nurul",
      "Arin Siti",
      "Miranda Oktavia",
      "Ismi Laras",
      "Yuli Santika",
      "Destri Aura",
      "Syahda Aulia",
    ];
    var AWALAN_POSTER =
      "gambar/poster-"; /* file: gambar/poster-1.jpg, poster-2.png, ... */
    var EKSTENSI_POSTER = ["png", "jpg", "jpeg"];
    var daftarPoster = [];
    var posterAktif = -1;

    /* --- Lightbox --- */
    var lb = document.createElement("div");
    lb.className = "lightbox";
    lb.hidden = true;
    lb.innerHTML =
      '<button type="button" class="lightbox-close" aria-label="Tutup">×</button>' +
      '<button type="button" class="lightbox-nav lightbox-prev" aria-label="Sebelumnya">‹</button>' +
      '<figure class="lightbox-body"><img alt=""><figcaption></figcaption></figure>' +
      '<button type="button" class="lightbox-nav lightbox-next" aria-label="Berikutnya">›</button>';
    document.body.appendChild(lb);
    var lbImg = lb.querySelector("img");
    var lbCap = lb.querySelector("figcaption");

    function bukaPoster(i) {
      posterAktif = i;
      lbImg.src = daftarPoster[i].src;
      lbImg.alt = daftarPoster[i].judul;
      lbCap.textContent = daftarPoster[i].judul;
      lb.hidden = false;
      document.body.style.overflow = "hidden";
    }
    function tutupPoster() {
      lb.hidden = true;
      lbImg.removeAttribute("src");
      document.body.style.overflow = "";
    }
    function geserPoster(arah) {
      var ada = [];
      daftarPoster.forEach(function (d, i) {
        if (d.src) ada.push(i);
      });
      var pos = ada.indexOf(posterAktif);
      if (pos === -1 || ada.length < 2) return;
      bukaPoster(ada[(pos + arah + ada.length) % ada.length]);
    }

    lb.querySelector(".lightbox-close").addEventListener("click", tutupPoster);
    lb.querySelector(".lightbox-prev").addEventListener("click", function () {
      geserPoster(-1);
    });
    lb.querySelector(".lightbox-next").addEventListener("click", function () {
      geserPoster(1);
    });
    lb.addEventListener("click", function (e) {
      if (e.target === lb) tutupPoster();
    });
    document.addEventListener("keydown", function (e) {
      if (lb.hidden) return;
      if (e.key === "Escape") tutupPoster();
      if (e.key === "ArrowLeft") geserPoster(-1);
      if (e.key === "ArrowRight") geserPoster(1);
    });

    /* --- Kisi poster --- */
    JUDUL_POSTER.forEach(function (judul, i) {
      var nomor = i + 1;
      var data = { judul: judul, src: null };
      daftarPoster.push(data);

      var fig = document.createElement("figure");
      fig.className = "poster-item";

      var frame = document.createElement("button");
      frame.type = "button";
      frame.className = "poster-frame g" + ((i % 6) + 1);
      frame.disabled = true; /* aktif setelah foto ditemukan */
      frame.setAttribute("aria-label", "Buka " + judul);

      var img = document.createElement("img");
      img.alt = judul;
      img.loading = "lazy";
      var urutan = 0;

      img.onload = function () {
        data.src = img.src;
        frame.disabled = false;
        frame.classList.add("ada");
      };
      img.onerror = function () {
        urutan++;
        if (urutan < EKSTENSI_POSTER.length) {
          img.src = AWALAN_POSTER + nomor + "." + EKSTENSI_POSTER[urutan];
        } else {
          img.remove();
          /* tidak ada foto: tetap kotak warna */
        }
      };
      img.src = AWALAN_POSTER + nomor + "." + EKSTENSI_POSTER[0];

      frame.addEventListener("click", function () {
        bukaPoster(i);
      });

      var cap = document.createElement("figcaption");
      cap.textContent = judul;

      frame.appendChild(img);
      fig.appendChild(frame);
      fig.appendChild(cap);
      posterGrid.appendChild(fig);
    });
  }
  /* ---------- Podcast (podcast.html) ---------- */
  var podPlayer = document.getElementById("podPlayer");
  if (podPlayer) {
    /* Ganti dengan link video podcast asli milikmu */
    var EPISODE = {
      label: "Episode 1",
      judul: "Takut salah jurusan, takut salah masa depan",
      narasumber: "Career Adaptability Team",
      durasi: "12 menit",
      link: "https://youtu.be/APOl-QFE0gs",
    };

    /* ID video YouTube */
    function ambilIdYoutube(teks) {
      teks = String(teks || "").trim();
      if (/^[\w-]{11}$/.test(teks)) return teks;

      try {
        var url = new URL(teks);
        if (url.hostname.includes("youtu.be")) {
          return url.pathname.replace("/", "").slice(0, 11);
        }
        if (url.searchParams.get("v")) {
          return url.searchParams.get("v").slice(0, 11);
        }
        var jalur = url.pathname.match(/\/(?:embed|shorts|live)\/([\w-]{11})/);
        if (jalur) return jalur[1];
      } catch (e) {
        var m = teks.match(
          /(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([\w-]{11})/,
        );
        if (m) return m[1];
      }
      return "";
    }

    var idVideo = ambilIdYoutube(EPISODE.link);

    /* Pemutar video */
    var podVideo = document.createElement("div");
    if (idVideo) {
      podVideo.className = "pod-video";
      var iframePod = document.createElement("iframe");
      iframePod.src = "https://www.youtube.com/embed/" + idVideo + "?rel=0";
      iframePod.title = EPISODE.judul;
      iframePod.allow =
        "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      iframePod.referrerPolicy = "strict-origin-when-cross-origin";
      iframePod.allowFullscreen = true;
      podVideo.appendChild(iframePod);
    } else {
      podVideo.className = "pod-video kosong";
      podVideo.textContent = "Video episode ini segera hadir";
    }

    /* Keterangan di bawah video */
    var podInfo = document.createElement("div");
    podInfo.className = "pod-info";

    var podLabel = document.createElement("span");
    podLabel.className = "tag";
    podLabel.textContent = EPISODE.label;

    var podJudul = document.createElement("h2");
    podJudul.textContent = EPISODE.judul;

    var podNara = document.createElement("p");
    podNara.textContent =
      EPISODE.narasumber + (EPISODE.durasi ? " · " + EPISODE.durasi : "");

    podInfo.appendChild(podLabel);
    podInfo.appendChild(podJudul);
    podInfo.appendChild(podNara);

    podPlayer.appendChild(podVideo);
    podPlayer.appendChild(podInfo);
  }
  /* ---------- About Us: foto kelompok + anggota zigzag (about.html) ---------- */
  var abtList = document.getElementById("abtList");
  if (abtList) {
    /* Data anggota. Urutan = nomor file foto: anggota pertama memakai abt-1, dst.
       detail = baris keterangan kecil (boleh dikosongkan: detail: []) */
    var ANGGOTA = [
      {
        nama: "Sulhan Alwi Rohman",
        peran: "Anggota",
        bio: "Tulis satu atau dua kalimat tentang anggota ini.",
        detail: ["NIM: 1254010086", "Program Studi: Bimbingan Konseling Islam"],
      },
      {
        nama: "Syahda Aulia",
        peran: "Anggota",
        bio: "fun fact nya suka mengamati karakter dan perilaku orang sampe kadang kepikiran sendiri, suka kegiatan volunteer terlebih lagi kalo sama anak anak.",
        detail: ["NIM: 1254010113", "Program Studi: Bimbingan Konseling Islam"],
      },
      {
        nama: "Yuli Santika",
        peran: "Anggota",
        bio: "Tulis satu atau dua kalimat tentang anggota ini.",
        detail: ["NIM: 1254010102", "Program Studi: Bimbingan Konseling Islam"],
      },
      {
        nama: "Zanira Nurul K.",
        peran: "Anggota",
        bio: "Bisa tidur dalam keadaan berisik.",
        detail: ["NIM: 1254010100", "Program Studi: Bimbingan Konseling Islam"],
      },
      {
        nama: "Destri Aura T.",
        peran: "Anggota",
        bio: "Gak suka ikan tapi suka ikan asin",
        detail: ["NIM: 1254010105", "Program Studi: Bimbingan Konseling Islam"],
      },
      {
        nama: "Ismi Laras U",
        peran: "Anggota",
        bio: "Kalau tidur harus ada bantal bucuk nya.",
        detail: ["NIM: 1254010088", "Program Studi: Bimbingan Konseling Islam"],
      },
      {
        nama: "Arin Siti B.",
        peran: "Anggota",
        bio: "fun fact aku gabisa nyetrika baju.",
        detail: ["NIM: 1254010073", "Program Studi: Bimbingan Konseling Islam"],
      },
      {
        nama: "Miranda Okatavia R.",
        peran: "Anggota",
        bio: "fun fact aku itu suka banget makan sambil nonton atau demus.",
        detail: ["NIM: 1254010074", "Program Studi: Bimbingan Konseling Islam"],
      },
    ];
    var FOTO_KELOMPOK = "gambar/abt-kelompok";
    var AWALAN_ANGGOTA = "gambar/abt-";
    var EKSTENSI_ABT = ["png", "jpg", "jpeg"];

    function buatElAbt(tag, kelas, teks) {
      var n = document.createElement(tag);
      if (kelas) n.className = kelas;
      if (teks) n.textContent = teks;
      return n;
    }

    /* foto  */
    function muatFotoAbt(tanpaEkstensi, wadah, alt) {
      var img = document.createElement("img");
      img.alt = alt;
      img.loading = "lazy";
      var urutan = 0;
      img.onload = function () {
        wadah.classList.add("ada");
      };
      img.onerror = function () {
        urutan++;
        if (urutan < EKSTENSI_ABT.length) {
          img.src = tanpaEkstensi + "." + EKSTENSI_ABT[urutan];
        } else {
          img.remove();
        }
      };
      img.src = tanpaEkstensi + "." + EKSTENSI_ABT[0];
      wadah.appendChild(img);
    }

    /* Foto kelompok */
    var abtGroup = document.getElementById("abtGroup");
    if (abtGroup) muatFotoAbt(FOTO_KELOMPOK, abtGroup, "Foto kelompok");

    /* Anggota: ganjil foto di kiri, genap foto di kanan  */
    ANGGOTA.forEach(function (a, i) {
      var item = buatElAbt("article", "abt-item");

      var foto = buatElAbt("div", "abt-foto g" + ((i % 6) + 1));
      muatFotoAbt(AWALAN_ANGGOTA + (i + 1), foto, a.nama);

      var isi = buatElAbt("div", "abt-isi");
      isi.appendChild(buatElAbt("span", "tag", a.peran));
      isi.appendChild(buatElAbt("h3", "", a.nama));
      isi.appendChild(buatElAbt("p", "", a.bio));

      if (a.detail && a.detail.length) {
        var ul = buatElAbt("ul", "abt-detail");
        a.detail.forEach(function (d) {
          ul.appendChild(buatElAbt("li", "", d));
        });
        isi.appendChild(ul);
      }

      item.appendChild(foto);
      item.appendChild(isi);
      abtList.appendChild(item);
    });
  }
  /* ---------- Live Streaming: dokumentasi sesi (live-streaming.html) ---------- */
  var liveRow = document.getElementById("liveRow");
  if (liveRow) {
    var LIVE = [
      {
        sesi: "Sesi pertanyaan 1",
        ket: "Tuliskan topik atau pertanyaan yang dibahas pada sesi ini.",
      },
      {
        sesi: "Sesi pertanyaan 2",
        ket: "Tuliskan topik atau pertanyaan yang dibahas pada sesi ini.",
      },
      {
        sesi: "Sesi pertanyaan 3",
        ket: "Tuliskan topik atau pertanyaan yang dibahas pada sesi ini.",
      },
      {
        sesi: "Sesi pertanyaan 4",
        ket: "Tuliskan topik atau pertanyaan yang dibahas pada sesi ini.",
      },
    ];
    var AWALAN_LIVE =
      "gambar/live-"; /* file: gambar/live-1.jpg ... live-4.jpg */
    var EKSTENSI_LIVE = ["png", "jpg", "jpeg"];

    LIVE.forEach(function (d, i) {
      var nomor = i + 1;

      var fig = document.createElement("figure");
      fig.className = "live-item";

      var foto = document.createElement("div");
      foto.className = "live-foto g" + ((i % 6) + 1);

      var img = document.createElement("img");
      img.alt = d.sesi;
      img.loading = "lazy";
      var urutan = 0;
      img.onload = function () {
        foto.classList.add("ada");
      };
      img.onerror = function () {
        urutan++;
        if (urutan < EKSTENSI_LIVE.length) {
          img.src = AWALAN_LIVE + nomor + "." + EKSTENSI_LIVE[urutan];
        } else {
          img.remove();
        }
      };
      img.src = AWALAN_LIVE + nomor + "." + EKSTENSI_LIVE[0];
      foto.appendChild(img);

      var cap = document.createElement("figcaption");
      var judul = document.createElement("strong");
      judul.textContent = d.sesi;
      var ket = document.createElement("span");
      ket.textContent = d.ket;
      cap.appendChild(judul);
      cap.appendChild(ket);

      fig.appendChild(foto);
      fig.appendChild(cap);
      liveRow.appendChild(fig);
    });
  }
  /* ---------- Tahun di footer ---------- */
  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();
