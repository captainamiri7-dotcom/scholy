// SCHOLY search suggestions. Any input with data-suggest gets live suggestions.
// Suggestions come from Wikipedia's public search, so they cover any topic.
(function () {
  var ENDPOINT = 'https://en.wikipedia.org/w/api.php';
  var MIN_CHARS = 2;
  var DELAY = 250;

  function attach(input) {
    var wrap = document.createElement('div');
    wrap.className = 'suggest-wrap';
    input.parentNode.insertBefore(wrap, input);
    wrap.appendChild(input);

    var list = document.createElement('ul');
    list.className = 'suggest-list';
    list.hidden = true;
    wrap.appendChild(list);

    var timer = null;
    var items = [];
    var active = -1;
    var lastQuery = '';

    input.setAttribute('autocomplete', 'off');

    function hide() {
      list.hidden = true;
      items = [];
      active = -1;
    }

    function render() {
      list.innerHTML = '';
      active = -1;
      if (!items.length) {
        list.hidden = true;
        return;
      }
      items.forEach(function (text, i) {
        var li = document.createElement('li');
        li.textContent = text;
        li.setAttribute('data-i', String(i));
        list.appendChild(li);
      });
      list.hidden = false;
    }

    function highlight(index) {
      var nodes = list.querySelectorAll('li');
      for (var i = 0; i < nodes.length; i++) {
        nodes[i].classList.toggle('is-active', i === index);
      }
      active = index;
    }

    function choose(index) {
      if (items[index] === undefined) return;
      input.value = items[index];
      hide();
    }

    function fetchSuggestions(query) {
      if (query === lastQuery) return;
      lastQuery = query;

      var url = ENDPOINT +
        '?action=opensearch&limit=6&namespace=0&format=json&origin=*&search=' +
        encodeURIComponent(query);

      fetch(url)
        .then(function (res) { return res.json(); })
        .then(function (data) {
          if (input.value.trim() !== query) return; // the user has typed on since
          items = Array.isArray(data[1]) ? data[1] : [];
          render();
        })
        .catch(function () { hide(); });
    }

    input.addEventListener('input', function () {
      clearTimeout(timer);
      var query = input.value.trim();
      if (query.length < MIN_CHARS) {
        lastQuery = '';
        hide();
        return;
      }
      timer = setTimeout(function () { fetchSuggestions(query); }, DELAY);
    });

    input.addEventListener('keydown', function (event) {
      if (list.hidden) return;
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        highlight(Math.min(active + 1, items.length - 1));
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        highlight(Math.max(active - 1, 0));
      } else if (event.key === 'Enter' && active >= 0) {
        event.preventDefault();
        choose(active);
      } else if (event.key === 'Escape') {
        hide();
      }
    });

    list.addEventListener('click', function (event) {
      var li = event.target.closest('li');
      if (li) choose(Number(li.getAttribute('data-i')));
    });

    input.addEventListener('blur', function () {
      setTimeout(hide, 200); // lets a tap on a suggestion register first
    });
  }

  document.querySelectorAll('input[data-suggest]').forEach(attach);
})();
