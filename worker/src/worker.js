import html from "./table.html"

export default {
   async fetch(request, env, ctx) {
      if (request.method === "POST") {
         await request.text().then(gotId);
         return new Response(null, 
            {status: 204, headers: {"Access-Control-Allow-Origin": "*"}});
      }

      return htmlMaker();
   }
};

async function gotId(Id) {
   console.log(escapeHtml(Id));
}

function escapeHtml(unsafe) {
   return unsafe
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
}

async function htmlMaker() {
   var htmlNew = html.replace("${rows}", `
<tr>
   <td>Tamriel</td>
   <td class = "num">57</td>
</tr>`)
   return new Response(htmlNew,  
      {headers: {"Content-ddType": "text/html; charset=utf-8"}});
}