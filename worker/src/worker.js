import html from "./table.html"
import set from "./set.sql"
import list from "./list.sql"

export default {
   async fetch(request, env, ctx) {
      if (request.method === "POST") {
         var headers = {"Access-Control-Allow-Origin": "*"}
         var id = "";
         var d = new TextDecoder()
         for await (var chunk of request.body) {
            if (id.length + chunk.length > 1024) {
               return new Response(null, {status: 413, headers: headers});
            }
            id += d.decode(chunk);
         }
         
         if (id.length === 0) {
            return new Response("Request body was empty\n", 
               {status: 400, headers: headers});
         }
         
         try {
            var ret = await env.db.prepare(set).bind(id).run();
            if (!ret.success) {
               return dbErr("success false on set");
            }
         } catch (e) {
            return dbErr(e.message);
         }
         
         return new Response(null, {status: 204, headers: headers});
      }
      
      if (new URL(request.url).pathname !== '/') {
         return new Response("404 not found\n", {status: 404});
      }

      var rows = "";
      var results;
      try {
         var ret = await env.db.prepare(list).run();
         if (!ret.success) {
            return dbErr("success false on read");
         }
         results = ret.results;
      } catch (e) {
         return dbErr(e.message);
      }
      
      for (var row of results) {
         if (row.siteid === undefined) {
            return dbErr("siteid undefined in row");
         }
         if (row.visits === undefined) {
            return dbErr("visits undefined in row");
         }
         rows += `
<tr>
   <td>${escapeHtml(row.siteid)}</td>
   <td class = "num">${row.visits}</td>
</tr>`
      }
      
      var htmlNew = html.replace("${rows}", rows);
      return new Response(htmlNew,  
         {headers: {"Content-Type": "text/html; charset=utf-8"}});
   }
};

function dbErr(e) {
   console.error(e);
   var headers = {"Access-Control-Allow-Origin": "*"};
   // not the best, since other errors could contain these words if they are in
   // the database data, but it's the best I could come up with
   if (/exceeded|overloaded/i.test(e)) {
      return new Response("Database exceeded limits\n",
         {status: 503, headers: headers});
   } else {
      return new Response("Error accessing database\n",
         {status: 500, headers: headers});
   }
}

// based on https://stackoverflow.com/a/6234804
function escapeHtml(unsafe) {
   return unsafe
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
}