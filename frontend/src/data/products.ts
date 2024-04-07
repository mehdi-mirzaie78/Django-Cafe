export default {
  count: 2,
  next: null,
  previous: null,
  results: [
    {
      id: 1,
      name: "Test Product",
      slug: "test-product",
      description: "",
      unit_price: 100,
      discount: 0,
      price: 100,
      media: [
        {
          id: 1,
          file_type: "image",
          file: "https://s3.ir-thr-at1.arvanstorage.ir/cuppa-cloud/profile_AxFRVNf.jpg",
        },
      ],
      categories: [1],
      stock: 10,
    },
    {
      id: 2,
      name: "Pizza Special",
      slug: "pizza-special",
      description: "",
      unit_price: 200,
      discount: 0,
      price: 200,
      media: [
        {
          id: 2,
          file_type: "image",
          file: "https://s3.ir-thr-at1.arvanstorage.ir/cuppa-cloud/pizza.jpeg",
        },
      ],
      categories: [2],
      stock: 20,
    },
  ],
};
