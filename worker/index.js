export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === "www.egitseloyun.net") {
      return Response.redirect(`https://egitseloyun.net${url.pathname}${url.search}`, 301);
    }
    return env.ASSETS.fetch(request);
  },
};
