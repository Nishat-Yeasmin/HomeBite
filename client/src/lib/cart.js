
const CART_KEY = "homebite-cart";

export const getCart = () => {
  if (typeof window === "undefined") return [];

  try {
    const cart = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    return Array.isArray(cart) ? cart : [];
  } catch (error) {
    console.error("Cart read error:", error);
    return [];
  }
};

export const saveCart = (cart) => {
  if (typeof window === "undefined") return;

  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  window.dispatchEvent(new Event("homebite-cart-updated"));
};

export const addToCart = (food) => {
  const foodId = Number(food.food_id ?? food.id);

  if (!Number.isInteger(foodId) || foodId <= 0) {
    console.error("Invalid database food ID:", food);
    return false;
  }

  const cart = getCart();

  const existingItem = cart.find(
    (item) => Number(item.food_id ?? item.id) === foodId
  );

  let updatedCart;

  if (existingItem) {
    updatedCart = cart.map((item) => {
      if (Number(item.food_id ?? item.id) === foodId) {
        return {
          ...item,
          id: foodId,
          food_id: foodId,
          quantity: Math.max(1, Number(item.quantity) || 1) + 1,
        };
      }

      return item;
    });
  } else {
    updatedCart = [
      ...cart,
      {
        id: foodId,
        food_id: foodId,
        name: food.name,
        price: Number(food.price),
        image: food.image || food.image_url || "",
        category: food.category || "Homemade Food",
        quantity: 1,
      },
    ];
  }

  saveCart(updatedCart);
  return true;
};

export const updateCartQuantity = (id, quantity) => {
  const cart = getCart();
  const foodId = Number(id);
  const newQuantity = Number(quantity);

  if (!Number.isInteger(foodId) || !Number.isInteger(newQuantity)) return;

  const updatedCart = cart.map((item) => {
    if (Number(item.food_id ?? item.id) === foodId) {
      return {
        ...item,
        quantity: Math.max(1, newQuantity),
      };
    }

    return item;
  });

  saveCart(updatedCart);
};

export const removeFromCart = (id) => {
  const foodId = Number(id);

  const updatedCart = getCart().filter(
    (item) => Number(item.food_id ?? item.id) !== foodId
  );

  saveCart(updatedCart);
};

export const clearCart = () => saveCart([]);

export const getCartCount = () => {
  return getCart().reduce(
    (total, item) => total + (Number(item.quantity) || 0),
    0
  );
};
