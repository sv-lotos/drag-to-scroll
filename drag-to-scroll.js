(function() {
  function isTouchOnlyDevice() {
     return window.matchMedia('(pointer: coarse)').matches &&
           !window.matchMedia('(pointer: fine)').matches;
  }

 window.initDragScroll = function(selector) {
    const containers = document.querySelectorAll(selector);

    containers.forEach(container => {
      if (container._dragScrollHandlers) {
        const h = container._dragScrollHandlers;
        container.removeEventListener('mousedown', h.mousedown);
        window.removeEventListener('mousemove', h.mousemove);
        window.removeEventListener('mouseup', h.mouseup);
        container.removeEventListener('touchstart', h.touchstart);
        container.removeEventListener('touchmove', h.touchmove);
        container.removeEventListener('click', h.click, true);
        delete container._dragScrollHandlers;
        container.classList.remove('active');
        container.style.cursor = '';
      }

      console.log('initDragScroll:', selector,
                  'touchOnly:', isTouchOnlyDevice(),
                  'scrollWidth:', container.scrollWidth,
                  'clientWidth:', container.clientWidth);

      if (isTouchOnlyDevice()) return;
      if (container.scrollWidth <= container.clientWidth + 1) return;

      let isDown = false;
      let startX = 0;
      let startScroll = 0;

      function getClientX(e) {
        return e.touches ? e.touches[0].clientX : e.clientX;
      }

      function onMouseDown(e) {
        isDown = true;
        container.classList.add('active');
        const rect = container.getBoundingClientRect();
        startX = getClientX(e) - rect.left;
        startScroll = container.scrollLeft;
        e.preventDefault();
      }

      function onMouseMove(e) {
        if (!isDown) return;
        e.preventDefault();
        const rect = container.getBoundingClientRect();
        const x = getClientX(e) - rect.left;
        const walk = (x - startX) * 1.5; 
        container.scrollLeft = startScroll - walk;
      }

      function onMouseUp() {
        isDown = false;
        container.classList.remove('active');
      }

      function onTouchStart(e) {
        const rect = container.getBoundingClientRect();
        startX = getClientX(e) - rect.left;
        startScroll = container.scrollLeft;
      }

      function onTouchMove(e) {
        const rect = container.getBoundingClientRect();
        const x = getClientX(e) - rect.left;
        const walk = (x - startX) * 1.5;
        container.scrollLeft = startScroll - walk;
      }

      function onClick(e) {
        if (Math.abs(container.scrollLeft - startScroll) > 5) {
          e.preventDefault();
          e.stopPropagation();
        }
      }

      container.addEventListener('mousedown', onMouseDown);
      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
      container.addEventListener('touchstart', onTouchStart, { passive: true });
      container.addEventListener('touchmove', onTouchMove, { passive: true });
      container.addEventListener('click', onClick, true);

     container._dragScrollHandlers = {
        mousedown: onMouseDown,
        mousemove: onMouseMove,
        mouseup: onMouseUp,
        touchstart: onTouchStart,
        touchmove: onTouchMove,
        click: onClick
      };

      container.style.cursor = 'grab';
    });
  };

  let resizeTimer;
  const observedSelectors = new Set();

  const originalInit = window.initDragScroll;
  window.initDragScroll = function(selector) {
    observedSelectors.add(selector);
    originalInit(selector);
  };

  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      observedSelectors.forEach(sel => originalInit(sel));
    }, 150);
  });

})();
