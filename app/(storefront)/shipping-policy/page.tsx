import { PageHero } from "@/components/storefront/page-hero";

export const metadata = {
  title: "Kargo ve Teslimat Politikası | Yücel Avize",
  description: "Yücel Avize kargo, teslimat ve nakliye koşulları politikası.",
  alternates: { canonical: "https://www.yucelavize.com/shipping-policy" },
};

export default function ShippingPolicyPage() {
  return (
    <div className="w-full bg-background font-sans min-h-screen pb-16">
      <PageHero
        title="Kargo Politikası"
        breadcrumbs={[
          { label: "Ana Sayfa", href: "/" },
          { label: "Kargo Politikası" },
        ]}
      />

      <div className="container mx-auto px-4 mt-6 md:mt-12">
        <div className="prose prose-slate prose-headings:text-foreground prose-p:text-muted-foreground prose-a:text-primary prose-li:text-muted-foreground max-w-none">
          <p className="text-sm text-muted-foreground mb-8">
            <strong>Son Güncelleme:</strong> {new Date().toLocaleDateString('tr-TR')}
          </p>

          <p>
            Bu sayfa, <strong>Yücel Avize</strong> markası üzerinden gerçekleştirilen satışlarda teslimat ve iade süreçlerine ilişkin şartları düzenler. Tüm işlemler, YÜCEL AVİZE tarafından yürütülmektedir.
          </p>

          <h2 className="text-2xl font-bold mt-10 mb-4 text-foreground">1. Teslimat Koşulları (Türkiye, İngiltere &amp; Avrupa)</h2>
          <p>Siparişler, ödeme onayının ardından stok durumuna bağlı olarak 1–4 iş günü içerisinde özenle paketlenerek kargoya teslim edilir.</p>
          <p><strong>Yurt İçi Teslimat (Türkiye):</strong> Türkiye sınırları içerisindeki tüm siparişlerde kargo tamamen ücretsizdir.</p>
          <p><strong>Yurt Dışı Teslimat (İngiltere / Birleşik Krallık, Avrupa Birliği, İsviçre, Norveç, ABD, Kanada ve Avustralya):</strong> Uluslararası siparişler anlaşmalı lojistik partnerimiz <strong>ShipEntegra</strong> (İngiltere Eko Plus, Karayolu, Widect, Express, UPS) aracılığıyla <strong>DDP (Delivered Duty Paid — Gümrük Vergisi ve İthalat KDV&apos;si Ödenmiş)</strong> modeliyle gönderilir.</p>
          <ul className="list-disc pl-6 space-y-2 mt-4">
            <li><strong>İngiltere (Birleşik Krallık — GB):</strong> İngiltere–Türkiye Serbest Ticaret Anlaşması ve UK Global Tariff (HS 9405.11) kapsamında aydınlatma ürünlerinde gümrük vergisi %0&apos;dır. %20 UK İthalat KDV&apos;si (UK VAT) ödeme ekranında DDP olarak hesaplanır; teslimatta kapıda ekstra vergi çıkmaz.</li>
            <li><strong>Avrupa Birliği (AB):</strong> 1 Temmuz 2026 ve 1 Kasım 2026 AB gümrük düzenlemeleri uyarınca 150€ altı siparişlerde kalem başına 3€ sabit gümrük vergisi + 2€ AB işlem harcı ve hedef ülke KDV&apos;si; 150€ üzeri siparişlerde %2,7 standart aydınlatma gümrük vergisi + 2€ işlem harcı ve hedef ülke KDV&apos;si DDP kapsamında ödeme anında tahsil edilir.</li>
            <li><strong>İsviçre (CH):</strong> 2024 sanayi tarifesi muafiyeti kapsamında gümrük vergisi %0&apos;dır; %8,1 İsviçre KDV&apos;si (5 CHF altı vergi muafiyeti dikkate alınarak) DDP olarak hesaplanır.</li>
            <li><strong>Teslimat Süreleri:</strong> Express servislerde 2–4 iş günü, İngiltere Eko Plus / Ekonomik hava servislerinde 4–7 iş günü, Karayolu servislerinde 6–10 iş günüdür.</li>
          </ul>
          <p className="mt-4">Kargo firması kaynaklı gecikmelerden firmamız sorumlu tutulamaz; ancak sürecin takibi tarafımızca sağlanır.</p>
          <p>Teslimat sırasında paketin hasarlı olması durumunda, kargo görevlisine hasar tespit tutanağı tutturulması ve ürünün teslim alınmaması gerekmektedir.</p>

          <h2 className="text-2xl font-bold mt-10 mb-4 text-foreground">2. İade ve Değişim Koşulları</h2>
          <ul className="list-disc pl-6 space-y-2 mt-4">
            <li>İade veya değişim talebi oluşturulan ürünlerin; kullanılmamış, montajı yapılmamış, orijinal ambalajı bozulmamış ve tekrar satılabilir durumda olması gerekmektedir.</li>
            <li>Ürünle birlikte gönderilen tüm aksesuarlar, montaj parçaları ve faturanın eksiksiz şekilde gönderilmesi zorunludur.</li>
          </ul>

          <h2 className="text-2xl font-bold mt-10 mb-4 text-foreground">3. İade Süreci</h2>
          <p>İade işlemi aşağıdaki adımlar izlenerek gerçekleştirilir:</p>
          <ul className="list-disc pl-6 space-y-2 mt-4">
            <li>İade talebinizi, web sitemizde yer alan iletişim kanalları üzerinden tarafımıza bildiriniz.</li>
            <li>Ürünü, anlaşmalı kargo firmamız ile tarafımızdan alacağınız iade kodunu kullanarak ücretsiz şekilde gönderebilirsiniz.</li>
            <li>Kargo firması tarafından tarafımıza ulaştırılan ürün, iade koşullarına uygunluk açısından kontrol edilir.</li>
            <li>İade onayının ardından, ürün bedeli ödeme yapılan yöntemle tarafınıza iade edilir.</li>
          </ul>

          <h2 className="text-2xl font-bold mt-10 mb-4 text-foreground">4. Cayma Hakkı Kapsamı Dışında Kalan Ürünler</h2>
          <p>Aşağıdaki ürünlerde cayma hakkı kullanılamaz:</p>
          <ul className="list-disc pl-6 space-y-2 mt-4">
            <li>Tüketicinin isteği doğrultusunda özel olarak üretilen veya kişiye özel hale getirilen ürünler</li>
            <li>Montajı yapılmış, kullanılmış veya tekrar satılabilirliğini kaybetmiş ürünler</li>
            <li>Elektrik bağlantısı yapılmış ve kullanılmış aydınlatma ürünleri</li>
          </ul>

          <h2 className="text-2xl font-bold mt-10 mb-4 text-foreground">5. İade ve Değişim Hakkında Genel Hükümler</h2>
          <ul className="list-disc pl-6 space-y-2 mt-4">
            <li>İade işlemlerinde, fatura ibrazı zorunludur.</li>
            <li>Ürün bedeli dışında oluşabilecek ek masraflar (kurulum, montaj vb.) iade kapsamına dahil değildir.</li>
            <li>Firmamız, mevzuata uygun şekilde cayma ve iade süreçlerini şeffaf ve hızlı biçimde yürütmeyi taahhüt eder.</li>
          </ul>

          <h2 className="text-2xl font-bold mt-10 mb-4 text-foreground">6. İletişim</h2>
          <p>
            Teslimat ve iade süreçleriyle ilgili her türlü soru ve talebiniz için bizimle iletişime geçebilirsiniz.
          </p>

          <div className="bg-secondary p-6 rounded-xl mt-6 border border-border">
            <h4 className="font-bold text-foreground mb-4">YÜCEL AVİZE</h4>
            <div className="space-y-2 text-muted-foreground">
              <p className="m-0"><strong>E-Posta:</strong> <a href="mailto:info@yucelavize.com" className="hover:text-primary transition">info@yucelavize.com</a></p>
              <p className="m-0"><strong>Telefon / WhatsApp:</strong> <a href="tel:+905431543457" className="hover:text-primary transition">+90 543 154 34 57</a></p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
