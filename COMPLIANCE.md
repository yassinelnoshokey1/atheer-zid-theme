# Atheer compliance — Zid developer updates, 25–29 December 2026

Source: [Developer updates: 25–29 December 2026](https://changelog.partner.zid.sa/changelog/64221) and [Language, market and delivery location](https://docs.zid.sa/language-market-and-delivery-location-2542216m0).

## English

1. **Same-origin storefront writes.** Cart add, update, and remove, wishlist, coupons, profile, product questions, and signed-in newsletter updates go through the official Zid storefront SDK. Catalog reads use same-origin `/api/v1/...` paths. Compare persistence stays in `localStorage` on this store. A merchant newsletter URL is posted only when it is same-origin; another origin is refused. A `403` / `Cross-origin request refused` response shows a toast. Theme scripts do not call hardcoded Zid API hosts, and writes are not sent from a cross-origin iframe.

2. **Language, market, and delivery location.** Language links use `url_for('change_locale')`, so the language is in the page path and is saved. Country and currency stay on the official region dialog and `zid.store.region` (`languages`, `countries`, `setRegion`). The theme does not put a country code in the address to change the market. Checkout opens `/locales/<language>-<country>?redirect_to=/checkout`.

3. **Customer name, email, and points.** The header greeting and profile form read the store customer only. There is no fallback to a Zid account name or email. Loyalty points render only when the store value is present; a `null` value hides the points UI.

4. **Blog related products.** The blog post page renders `related_products` with the standard product card (image, price, sale, add to cart). Older partial objects with only an id are hydrated from the same-origin product read.

5. **Bundle offers.** Bundle mode is treated as `standard` or `set_price` / `setprice`. Set-price offers show the fixed bundle price and the savings. Listing pages keep the official bundle progress component.

6. **Digital products.** The orders page shows download links and `downloadables[].expires_at` in the active language. Digital codes appear when the order is paid.

## العربية

1. **طلبات الكتابة من نفس نطاق المتجر.** إضافة السلة وتحديثها وحذفها، والمفضلة، والكوبونات، والملف الشخصي، وأسئلة المنتج، واشتراك النشرة للعميل المسجّل تمر عبر حزمة زد الرسمية لواجهة المتجر. قراءات الكتالوج تستخدم مسارات `/api/v1/...` على نفس النطاق. حفظ المقارنة يبقى في `localStorage` لهذا المتجر. رابط اشتراك النشرة يُرسل فقط إذا كان على نطاق المتجر، ويُرفض أي نطاق آخر. عند الاستجابة `403` أو `Cross-origin request refused` تظهر رسالة تنبيه. سكربتات الثيم لا تستدعي مضيفاً ثابتاً لواجهة زد، ولا تُرسل طلبات كتابة من إطار بنطاق آخر.

2. **اللغة والسوق وموقع التوصيل.** روابط اللغة تستخدم `url_for('change_locale')` حتى تظهر اللغة في مسار الصفحة وتُحفظ. الدولة والعملة تبقيان على نافذة المنطقة الرسمية وواجهة `zid.store.region` (`languages` و`countries` و`setRegion`). الثيم لا يضع رمز الدولة في العنوان لتغيير السوق. إتمام الطلب يفتح `/locales/<language>-<country>?redirect_to=/checkout`.

3. **اسم العميل وبريده ونقاطه.** تحية الترويسة ونموذج الملف الشخصي يقرآن عميل المتجر فقط، بلا الرجوع إلى اسم أو بريد حساب زد. نقاط الولاء تظهر فقط عندما تكون قيمة المتجر موجودة، وتُخفى واجهة النقاط عندما تكون القيمة `null`.

4. **منتجات المقال ذات الصلة.** صفحة المقال تعرض `related_products` ببطاقة المنتج القياسية (الصورة والسعر والتخفيض والإضافة إلى السلة). الكائنات القديمة الجزئية التي تحمل المعرّف فقط تُستكمل من قراءة المنتج على نفس النطاق.

5. **عروض الباقات.** وضع الباقة يُعامل على أنه `standard` أو `set_price` / `setprice`. عروض السعر الثابت تعرض سعر الباقة والتوفير. صفحات القوائم تبقي مكوّن تقدّم الباقة الرسمي.

6. **المنتجات الرقمية.** صفحة الطلبات تعرض روابط التنزيل و`downloadables[].expires_at` بلغة الصفحة. تظهر الأكواد الرقمية بعد دفع الطلب.
