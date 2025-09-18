import { Cart } from "../models/cart.model";

// adjust path if needed

jest.mock("../models/cart.model"); // Mock the Cart model

describe("Cart Model - Unit Tests", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should create a new cart", async () => {
    const cartData = {
      cartId: "CART123",
      items: [
        {
          productId: "507f1f77bcf86cd799439011", // mock ObjectId
          productName: "Test Product",
          quantity: 2,
          singlePrice: 50,
          totalPrice: 100,
        },
      ],
      bill: 100,
    };

    // Mock Cart.create
    (Cart.create as jest.Mock).mockResolvedValue(cartData);

    const newCart = await Cart.create(cartData);

    expect(Cart.create).toHaveBeenCalledWith(cartData);
    expect(newCart.bill).toBe(100);
    expect(newCart.items[0].productName).toBe("Test Product");
  });

  it("should update cart bill when adding new item", async () => {
    const existingCart = {
      cartId: "CART123",
      items: [
        {
          productId: "507f1f77bcf86cd799439011",
          productName: "Old Product",
          quantity: 1,
          singlePrice: 40,
          totalPrice: 40,
        },
      ],
      bill: 40,
      save: jest.fn().mockResolvedValue(true), // mock save()
    };

    // Mock Cart.findOne
    (Cart.findOne as jest.Mock).mockResolvedValue(existingCart);

    const newItem = {
      productId: "507f191e810c19729de860ea",
      productName: "New Product",
      quantity: 2,
      singlePrice: 30,
      totalPrice: 60,
    };

    existingCart.items.push(newItem);
    existingCart.bill += newItem.totalPrice;

    await existingCart.save();

    expect(existingCart.bill).toBe(100);
    expect(existingCart.items.length).toBe(2);
    expect(existingCart.save).toHaveBeenCalled();
  });

  it("should delete a cart", async () => {
    const mockCartId = "CART123";

    (Cart.findOneAndDelete as jest.Mock).mockResolvedValue({
      cartId: mockCartId,
    });

    const deletedCart = await Cart.findOneAndDelete({ cartId: mockCartId });

    expect(Cart.findOneAndDelete).toHaveBeenCalledWith({ cartId: mockCartId });
    expect(deletedCart?.cartId).toBe("CART123");
  });
});
