// IIFE prevents polluting global scope
(function () {
   var meta = document.querySelector("meta[name=\"view-counter-id\"]");
   var siteId = meta === null ? "" : meta.content;
   if (siteId === "") {
      var title = document.getElementsByTagName("title")[0];
      siteId = title === undefined ? "" : title.innerHTML;
   }
   if (siteId === "") {
      console.error("No identifier found for view counter. View count not being recorded");
      return
   }
   
   var req = new XMLHttpRequest();
   // URL is deployment of code here: https://github.com/GeorgeTR1/View-Counter/tree/main/worker/src
   req.open("POST", "https://view-counter.georgetr1.workers.dev/");
   var timeOutId = -1;
   
   req.onerror = function() {
      clearTimeout(timeOutId);
      console.error("Error making http request to view counter");
   }
   
   req.onload = function() {
      if (req.readyState === 4) {
         clearTimeout(timeOutId);
         if (req.status < 200 || req.status > 205) {
            console.warn("Unexpected status in response from view counter:\n" +
               req.status + " " + req.statusText + "\n" + req.responseText);
         }
      }
   }
   
   req.send(siteId);
   
   timeOutId = setTimeout(function() {
      console.warn("The request to the view counter has taken over 10 seconds to respond");
   }, 10 * 1000);
})();
