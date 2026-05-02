import http from "./http";

const productsApi = {
  list: () => http.get("/products").then((r) => r.data),
  get: (id) => http.get(`/products/${id}`).then((r) => r.data),
  create: (payload) => http.post("/products", payload).then((r) => r.data),
  update: (id, payload) =>
    http.put(`/products/${id}`, payload).then((r) => r.data),
  remove: (id) => http.delete(`/products/${id}`).then(() => undefined),
};

export default productsApi;
