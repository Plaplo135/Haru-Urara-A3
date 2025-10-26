/* global bootstrap */
(function() {
	'use strict';
	// ==============================
	// Offcanvas + smooth anchor scroll
	// ==============================
	document.addEventListener('DOMContentLoaded', function() {
		var offcanvasElement = document.getElementById('offcanvasRight');
		if(!offcanvasElement) return;
		var hasBootstrap = window && window.bootstrap && window.bootstrap.Offcanvas;
		var pendingTarget = null;

		function smoothScrollTo(el) {
			if(!el) return;
			try {
				el.scrollIntoView({
					behavior: 'smooth',
					block: 'start'
				});
			} catch(e) {
				el.scrollIntoView(true);
			}
		}
		// One hidden listener (no per-click function in loop)
		offcanvasElement.addEventListener('hidden.bs.offcanvas', function() {
			if(!pendingTarget) return;
			var toScroll = pendingTarget;
			pendingTarget = null;
			setTimeout(function() {
				smoothScrollTo(toScroll);
			}, 50);
		});
		// Delegate clicks from the offcanvas container
		offcanvasElement.addEventListener('click', function(e) {
			var link = e.target;
			// Walk up to anchor if an inner element was clicked
			while(link && link !== offcanvasElement && !(link.tagName === 'A' && (link.classList.contains('nav-link-off') || link.classList.contains('nav-link')))) {
				link = link.parentNode;
			}
			if(!link || link === offcanvasElement) return;
			var href = link.getAttribute('href');
			if(!href || href.charAt(0) !== '#') return;
			e.preventDefault();
			var target = document.querySelector(href);
			if(!target) return;
			if(hasBootstrap) {
				var bs = bootstrap.Offcanvas.getInstance(offcanvasElement) || new bootstrap.Offcanvas(offcanvasElement);
				pendingTarget = target;
				bs.hide();
			} else {
				smoothScrollTo(target);
			}
		});
	});
	// =====================
	// Timeline reveal-once
	// =====================
	document.addEventListener('DOMContentLoaded', function() {
		var items = document.querySelectorAll('.timeline-item');
		if(!('IntersectionObserver' in window) || items.length === 0) return;
		var observer = new IntersectionObserver(function(entries, obs) {
			var i, entry;
			for(i = 0; i < entries.length; i++) {
				entry = entries[i];
				if(entry.isIntersecting) {
					entry.target.classList.add('show');
					obs.unobserve(entry.target);
				}
			}
		}, {
			root: null,
			threshold: 0.1
		});
		var k;
		for(k = 0; k < items.length; k++) observer.observe(items[k]);
	});
	// ===========================
	// Timeline "scrolling horse"
	// ===========================
	document.addEventListener('DOMContentLoaded', function() {
		var horse = document.getElementById('scrolling-horse');
		var firstItem = document.querySelector('.timeline-item');
		var lastItem = document.querySelector('.timeline-item:last-child');
		if(!horse || !firstItem || !lastItem) return;

		function onScroll() {
			var r1 = firstItem.getBoundingClientRect();
			var r2 = lastItem.getBoundingClientRect();
			var mid = window.innerHeight / 2;
			var active = (r1.top <= mid && r2.bottom >= mid);
			if(active) horse.classList.add('visible');
			else horse.classList.remove('visible');
		}
		window.addEventListener('scroll', onScroll, false);
		onScroll();
	});
	// =============
	// Button press
	// =============
	document.addEventListener('DOMContentLoaded', function() {
		var btn = document.querySelector('.abt-button');
		if(!btn) return;
		btn.addEventListener('mouseup', function() {
			var self = this;
			self.classList.add('active');
			setTimeout(function() {
				self.classList.remove('active');
			}, 300);
		});
	});
	// ======================
	// Gallery Carousel Script
	// ======================
	document.addEventListener('DOMContentLoaded', function() {
		var wrapper = document.getElementById('galleryCarouselWrapper');
		var slides = document.querySelectorAll('.gallery-carousel-slide');
		var prevBtn = document.getElementById('galleryPrevBtn');
		var nextBtn = document.getElementById('galleryNextBtn');
		var indicatorsContainer = document.getElementById('galleryIndicators');
		if(!wrapper || slides.length === 0 || !indicatorsContainer) return;
		var currentIndex = 0;
		var totalSlides = slides.length;

		function trimText(s) {
			return(s || '').replace(/^\s+|\s+$/g, '');
		}

		function getTextContentTrimmed(el, selector) {
			var node = el ? el.querySelector(selector) : null;
			return node ? trimText(node.textContent) : '';
		}

		function initCarousel() {
			while(wrapper.firstChild) wrapper.removeChild(wrapper.firstChild);
			var i, slide, item, img, imgSrc, title, description, parts;
			for(i = 0; i < slides.length; i++) {
				slide = slides[i];
				item = document.createElement('div');
				item.className = 'gallery-carousel-item';
				img = slide.querySelector('img');
				imgSrc = img ? img.src : '';
				title = getTextContentTrimmed(slide, '.gallery-slide-title');
				description = getTextContentTrimmed(slide, '.gallery-slide-description');
				// Build HTML via parts to avoid "misleading line break before +"
				parts = ['<div class="gallery-item-content">', '<div class="gallery-item-image" style="background-image:url(\'', imgSrc, '\')"></div>', '<div class="gallery-item-info">', '<h2 class="gallery-item-title">', title, '</h2>', '<p class="gallery-item-description">', description, '</p>', '</div>', '</div>'];
				item.innerHTML = parts.join('');
				wrapper.appendChild(item);
			}
			createIndicators();
			updateCarousel();
		}

		function createIndicators() {
			while(indicatorsContainer.firstChild) indicatorsContainer.removeChild(indicatorsContainer.firstChild);
			var i, dot;
			for(i = 0; i < totalSlides; i++) {
				dot = document.createElement('div');
				dot.className = 'gallery-indicator';
				if(i === 0) dot.classList.add('active');
				dot.setAttribute('data-index', String(i));
				indicatorsContainer.appendChild(dot);
			}
		}

		function updateCarousel() {
			var items = wrapper.querySelectorAll('.gallery-carousel-item');
			var indicators = indicatorsContainer.querySelectorAll('.gallery-indicator');
			var i, item, diff, dot;
			for(i = 0; i < items.length; i++) {
				item = items[i];
				item.classList.remove('active', 'next', 'prev', 'hidden');
				diff = i - currentIndex;
				if(diff === 0) item.classList.add('active');
				else if(diff === 1 || (currentIndex === totalSlides - 1 && i === 0)) item.classList.add('next');
				else if(diff === -1 || (currentIndex === 0 && i === totalSlides - 1)) item.classList.add('prev');
				else item.classList.add('hidden');
			}
			for(i = 0; i < indicators.length; i++) {
				dot = indicators[i];
				if(i === currentIndex) dot.classList.add('active');
				else dot.classList.remove('active');
			}
		}

		function nextSlide() {
			currentIndex = (currentIndex + 1) % totalSlides;
			updateCarousel();
		}

		function prevSlide() {
			currentIndex = (currentIndex - 1 + totalSlides) % totalSlides;
			updateCarousel();
		}
		// Arrow buttons
		if(nextBtn) nextBtn.addEventListener('click', nextSlide);
		if(prevBtn) prevBtn.addEventListener('click', prevSlide);
		// Indicator click delegation (no per-dot function in loop)
		indicatorsContainer.addEventListener('click', function(e) {
			var t = e.target;
			if(!t || !t.classList || !t.classList.contains('gallery-indicator')) return;
			var idx = parseInt(t.getAttribute('data-index'), 10);
			if(isNaN(idx)) return;
			currentIndex = idx;
			updateCarousel();
		});
		// Keyboard
		document.addEventListener('keydown', function(e) {
			var key = e.key || e.keyCode;
			if(key === 'ArrowLeft' || key === 37) prevSlide();
			if(key === 'ArrowRight' || key === 39) nextSlide();
		});
		initCarousel();
	});
	// ==================
	// Fade-in on scroll
	// ==================
	document.addEventListener('DOMContentLoaded', function() {
		var els = document.querySelectorAll('.scroll-fade-up');
		if(els.length === 0) return;

		function elementInView(el, offset) {
			var off = typeof offset === 'number' ? offset : 100;
			var top = el.getBoundingClientRect().top;
			var h = window.innerHeight || document.documentElement.clientHeight;
			return top <= h - off;
		}

		function handleScrollAnimation() {
			var i, el;
			for(i = 0; i < els.length; i++) {
				el = els[i];
				if(elementInView(el, 100)) el.classList.add('animate');
			}
		}
		window.addEventListener('scroll', handleScrollAnimation, false);
		handleScrollAnimation();
	});
})();