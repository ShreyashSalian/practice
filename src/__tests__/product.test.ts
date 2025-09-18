import { Product } from "../models/product.model";

jest.mock("../models/product.model");

describe("PRoduct Model - Unit test", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });
  it("Should create a product", async () => {
    const productData = {
      productName: "Mock phone",
      productDescription: "Mock Description",
      productCategory: "1234353434",
      productQuantity: 10,
      productPrice: 2000,
      productImages: ["mock.jpg"],
    };

    (Product.prototype.save as jest.Mock).mockResolvedValue(productData);
    const product = new Product(productData);
    const savedProduct = await product.save();
    expect(savedProduct.productName).toBe("Mock phone");
    expect(savedProduct.productPrice).toBe(2000);
  });
});
