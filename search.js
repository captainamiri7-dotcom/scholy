// SCHOLY search suggestions. Any input with data-suggest gets live suggestions.
// 1. Instant matches from Scholy's own subject list.
// 2. Wikipedia's public search for any other topic (no key needed).
(function () {
  var ENDPOINT = 'https://en.wikipedia.org/w/api.php';
  var MIN_CHARS = 2;
  var DELAY = 220;
  var LIMIT = 6;

  // Scholy's own subjects and topics, shown first so school subjects always appear
  var LOCAL = [
    'Mathematics', 'Further mathematics', 'English language', 'Physics', 'Chemistry', 'Biology',
    'Agricultural science', 'Health science', 'Computer science', 'Electronics', 'Data processing',
    'Engineering basics', 'Information technology', 'Accounting', 'Economics', 'Business studies',
    'Marketing', 'Banking and finance', 'Government', 'History', 'Geography', 'Literature',
    'Religious studies', 'General knowledge', 'Current affairs', 'Logic', 'Psychology', 'Philosophy',
    'Photosynthesis', 'Probability', 'The Renaissance', 'Climate and weather', 'Basic economics',
    'The water cycle', 'Solar system', 'Chemical reactions', 'Ancient Egypt', 'Shakespeare'
  ];

  var cache = {}; // remembers answers for each query, so repeats are instant
  var uid = 0;

  function localMatches(query) {
    var q = query.toLowerCase();
    var starts = [];
    var contains = [];
    LOCAL.forEach(function (name) {
      var n = name.toLowerCase();
      if (n.indexOf(q) === 0) starts.push(name);
      else if (n.indexOf(q) !== -1) contains.push(name);
    });
    return starts.concat(contains);
  }

  // Failed requests are not cached, so a later attempt can still succeed
  function remoteMatches(query) {
    if (cache[query]) return Promise.resolve(cache[query]);

    var url = ENDPOINT +
      '?action=opensearch&limit=' + LIMIT + '&namespace=0&format=json&origin=*&search=' +
      encodeURIComponent(query);

    return fetch(url)
      .then(function (res) { return res.json(); })
      .then(function (data) {
        var list = Array.isArray(data[1]) ? data[1] : [];
        cache[query] = list;
        return list;
      });
  }

  function attach(input) {
    var wrap = document.createElement('div');
    wrap.className = 'suggest-wrap';
    input.parentNode.insertBefore(wrap, input);
    wrap.appendChild(input);

    var listId = 'suggest-' + (++uid);
    var list = document.createElement('ul');
    list.className = 'suggest-list';
    list.id = listId;
    list.setAttribute('role', 'listbox');
    list.hidden = true;
    wrap.appendChild(list);

    input.setAttribute('autocomplete', 'off');
    input.setAttribute('role', 'combobox');
    input.setAttribute('aria-autocomplete', 'list');
    input.setAttribute('aria-expanded', 'false');
    input.setAttribute('aria-controls', listId);

    var timer = null;
    var items = [];
    var active = -1;
    var requestId = 0;

    function open(texts) {
      items = texts;
      active = -1;
      list.innerHTML = '';

      if (!items.length) {
        list.hidden = true;
        input.setAttribute('aria-expanded', 'false');
        return;
      }

      items.forEach(function (text, i) {
        var li = document.createElement('li');
        li.setAttribute('role', 'option');
        li.setAttribute('data-i', String(i));
        li.textContent = text;
        list.appendChild(li);
      });
      list.hidden = false;
      input.setAttribute('aria-expanded', 'true');
    }

    function close() {
      list.hidden = true;
      items = [];
      active = -1;
      input.setAttribute('aria-expanded', 'false');
    }

    function highlight(index) {
      var nodes = list.querySelectorAll('li');
      for (var i = 0; i < nodes.length; i++) {
        nodes[i].classList.toggle('is-active', i === index);
        nodes[i].setAttribute('aria-selected', i === index ? 'true' : 'false');
      }
      active = index;
      if (nodes[index] && nodes[index].scrollIntoView) {
        nodes[index].scrollIntoView({ block: 'nearest' });
      }
    }

    function choose(index) {
      if (items[index] === undefined) return;
      input.value = items[index];
      close();
    }

    function search() {
      var query = input.value.trim();
      var id = ++requestId;

      if (query.length < MIN_CHARS) {
        close();
        return;
      }

      // Scholy's own matches appear at once, then Wikipedia's are added when they arrive
      var local = localMatches(query);
      open(local.slice(0, LIMIT));

      remoteMatches(query).then(function (remote) {
        if (id !== requestId) return; // the user has typed on since
        if (input.value.trim() !== query) return;

        var merged = local.slice();
        remote.forEach(function (text) {
          var dup = merged.some(function (m) { return m.toLowerCase() === text.toLowerCase(); });
          if (!dup) merged.push(text);
        });
        open(merged.slice(0, LIMIT + 2));
      }).catch(function () {
        // Offline or blocked: the local matches stay on screen
      });
    }

    input.addEventListener('input', function () {
      clearTimeout(timer);
      timer = setTimeout(search, DELAY);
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
        close();
      }
    });

    // pointerdown with preventDefault: the tap registers before the input loses focus
    list.addEventListener('pointerdown', function (event) {
      var li = event.target.closest('li');
      if (!li) return;
      event.preventDefault();
      choose(Number(li.getAttribute('data-i')));
    });

    input.addEventListener('blur', function () {
      close();
    });
  }

  document.querySelectorAll('input[data-suggest]').forEach(attach);
})();
