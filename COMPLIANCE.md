# Atheer compliance — Zid developer updates, 25–29 December 2026

Source: [Developer updates: 25–29 December 2026](https://changelog.partner.zid.sa/changelog/64221) and [Language, market and delivery location](https://docs.zid.sa/language-market-and-delivery-location-2542216m0).

## English

1. **Same-origin storefront writes.** Cart add, update, and remove, wishlist, coupons, profile, product questions, and signed-in newsletter updates go through the official Zid storefront SDK. Catalog reads use same-origin `/api/v1/...` paths. Compare persistence stays in `localStorage` on this store. A merchant newsletter URL is posted only when it is same-origin; another origin is refused. A `403` / `Cross-origin request refused` response shows a toast. Theme scripts do not call hardcoded Zid API hosts, and writes are not sent from a cross-origin iframe.

2. **Language, market, and delivery location.** Language links use `url_for('change_locale')`, so the language is in the page path and is saved. Country and currency stay on the official region dialog and `zid.store.region` (`languages`, `countries`, `setRegion`). The theme does not put a country code in the address to change the market. Checkout opens `/locales/<language>-<country>?redirect_to=/checkout`.

3. **Customer name, email, and points.** The header greeting and profile form read the store customer only. There is no fallback to a Zid account name or email. Loyalty points render only when the store value is present; a `null` value hides the points UI.

4. **Blog related products.** The blog post page renders `related_products` with the standard product card (image, price, sale, add to cart). Older partial objects with only an id are hydrated from the same-origin product read.

5. **Bundle offers.** Bundle mode is treated as `standard` or `set_price` / `setprice`. Set-price offers show the fixed bundle price and the savings. Listing pages keep the official bundle progress component.

6. **Digital products.** The orders page shows download links and `downloadables[].expires_at` in the active language. Digital codes appear when the order is paid.

7. **Sales tools.** Installment messaging is shown only when Zid reports an enabled BNPL method. The theme reads `store.settings.checkout.payment_methods` and the same-origin `GET /api/v1/shipping-and-payment` list, and it also respects `store.settings.products.tabby_widget_enabled` and `tamara_widget_enabled`. The product and cart pages keep Zid’s official widgets from `vitrin:products/payment_widgets.jinja` and `vitrin:cart/payment_widgets.jinja`. If an official widget is visible, the theme does not repeat the message. If a BNPL method is enabled and the official widget is empty, the theme shows that method’s official logo and the live price divided by 4 for Tabby or Tamara, by 3 for Mispay, and by 5 for Emkan. If no BNPL method is enabled, the theme renders no installment box. The theme does not call Tabby or Tamara. Gift messages use `zid.cart.addGiftCard`. A paid wrap adds the merchant gift-wrap product through `zid.cart.addProduct`. Back-in-stock alerts post to the same-origin `/api/v1/products/<id>/stock-alerts` path. Review photos are read from the same-origin product reviews path.

8. **Login tab title.** `/auth/login` and `/account` redirect to Zid’s hosted sign-in at `sso.zid.store`. That page sets its own document title, currently `إتمام الطلب`. The theme cannot change a title on another origin.

9. **Payments.** Footer, product, cart, and shipping-page logos come from the enabled methods in `store.settings.checkout.payment_methods` (`icon`) and, on `/shipping-and-payment`, the `payment_methods` object (`icons`). The storefront refreshes those logos from the same-origin `GET /api/v1/shipping-and-payment` response, using each method's official `icons` URLs. If no logo URL is available, the row stays hidden. The theme does not draw substitute payment marks. Checkout links use `/locales/<language>-<country>?redirect_to=/checkout`. The theme does not add checkout scripts. Empty Apple Pay, Tabby, and Tamara widgets are hidden. Installment badges use the same official logo URLs when the store exposes Tabby or Tamara. Cart totals, coupons, and shipping estimates come from the Zid cart. When VAT is active, product and cart prices follow Zid formatted amounts and show whether the price includes VAT.

## العربية

1. **طلبات الكتابة من نفس نطاق المتجر.** إضافة السلة وتحديثها وحذفها، والمفضلة، والكوبونات، والملف الشخصي، وأسئلة المنتج، واشتراك النشرة للعميل المسجّل تمر عبر حزمة زد الرسمية لواجهة المتجر. قراءات الكتالوج تستخدم مسارات `/api/v1/...` على نفس النطاق. حفظ المقارنة يبقى في `localStorage` لهذا المتجر. رابط اشتراك النشرة يُرسل فقط إذا كان على نطاق المتجر، ويُرفض أي نطاق آخر. عند الاستجابة `403` أو `Cross-origin request refused` تظهر رسالة تنبيه. سكربتات الثيم لا تستدعي مضيفاً ثابتاً لواجهة زد، ولا تُرسل طلبات كتابة من إطار بنطاق آخر.

2. **اللغة والسوق وموقع التوصيل.** روابط اللغة تستخدم `url_for('change_locale')` حتى تظهر اللغة في مسار الصفحة وتُحفظ. الدولة والعملة تبقيان على نافذة المنطقة الرسمية وواجهة `zid.store.region` (`languages` و`countries` و`setRegion`). الثيم لا يضع رمز الدولة في العنوان لتغيير السوق. إتمام الطلب يفتح `/locales/<language>-<country>?redirect_to=/checkout`.

3. **اسم العميل وبريده ونقاطه.** تحية الترويسة ونموذج الملف الشخصي يقرآن عميل المتجر فقط، بلا الرجوع إلى اسم أو بريد حساب زد. نقاط الولاء تظهر فقط عندما تكون قيمة المتجر موجودة، وتُخفى واجهة النقاط عندما تكون القيمة `null`.

4. **منتجات المقال ذات الصلة.** صفحة المقال تعرض `related_products` ببطاقة المنتج القياسية (الصورة والسعر والتخفيض والإضافة إلى السلة). الكائنات القديمة الجزئية التي تحمل المعرّف فقط تُستكمل من قراءة المنتج على نفس النطاق.

5. **عروض الباقات.** وضع الباقة يُعامل على أنه `standard` أو `set_price` / `setprice`. عروض السعر الثابت تعرض سعر الباقة والتوفير. صفحات القوائم تبقي مكوّن تقدّم الباقة الرسمي.

6. **المنتجات الرقمية.** صفحة الطلبات تعرض روابط التنزيل و`downloadables[].expires_at` بلغة الصفحة. تظهر الأكواد الرقمية بعد دفع الطلب.

7. **أدوات المبيعات.** رسالة التقسيط تظهر فقط عندما تعلن زد وسيلة تقسيط مفعّلة. يقرأ الثيم `store.settings.checkout.payment_methods` وقائمة `GET /api/v1/shipping-and-payment` على نطاق المتجر، ويراعي أيضاً `store.settings.products.tabby_widget_enabled` و`tamara_widget_enabled`. تبقي صفحة المنتج والسلة ودجات زد الرسمية من `vitrin:products/payment_widgets.jinja` و`vitrin:cart/payment_widgets.jinja`. إذا ظهرت الودجة الرسمية لا يكرر الثيم الرسالة. إذا كانت وسيلة التقسيط مفعّلة والودجة فارغة، يعرض الثيم شعار المزود الرسمي والسعر الحالي مقسوماً على 4 لتابي أو تمارا، وعلى 3 لميس باي، وعلى 5 لإمكان. إذا لم تُفعَّل أي وسيلة تقسيط لا يعرض الثيم صندوق تقسيط. الثيم لا يتصل بتابي أو تمارا. رسالة الهدية تستخدم `zid.cart.addGiftCard`. التغليف المدفوع يضيف منتج التغليف عبر `zid.cart.addProduct`. تنبيه عودة المخزون يُرسل إلى مسار المتجر `/api/v1/products/<id>/stock-alerts`. صور التقييمات تُقرأ من مسار تقييمات المنتج على نطاق المتجر.

8. **عنوان تبويب تسجيل الدخول.** `/auth/login` و`/account` يحوّلان إلى صفحة دخول زد المستضافة على `sso.zid.store`. تلك الصفحة تضع عنوان المستند بنفسها، وهو حالياً `إتمام الطلب`. الثيم لا يستطيع تغيير عنوان على نطاق آخر.

9. **المدفوعات.** شعارات التذييل وصفحة المنتج والسلة وصفحة الشحن تأتي من الوسائل المفعّلة في `store.settings.checkout.payment_methods` (`icon`) ومن كائن `payment_methods` في صفحة الشحن (`icons`). تُحدَّث الشعارات من استجابة `GET /api/v1/shipping-and-payment` على نطاق المتجر باستخدام روابط `icons` الرسمية لكل وسيلة. إذا لم يتوفر رابط شعار يبقى الصف مخفياً. الثيم لا يرسم علامات دفع بديلة. روابط إتمام الطلب تستخدم `/locales/<language>-<country>?redirect_to=/checkout`. الثيم لا يضيف سكربتات دفع. ودجات Apple Pay وتابي وتمارا الفارغة تُخفى. شارات التقسيط تستخدم روابط الشعارات الرسمية نفسها عندما يعرض المتجر تابي أو تمارا. إجماليات السلة والكوبونات وتقدير الشحن تأتي من سلة زد. عند تفعيل الضريبة تتبع أسعار المنتج والسلة مبالغ زد المنسّقة وتوضح إن كان السعر شاملاً الضريبة.
