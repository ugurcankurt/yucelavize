import { Heading, Hr, Link, Section, Text, Img } from "react-email";
import * as React from "react";
import { BaseEmailLayout } from "./base-email-layout";
import { sharedStyles } from "./shared-styles";

interface OrderItem {
  id?: string;
  quantity: number;
  unit_price: number;
  product?: {
    name: string;
    images?: string[];
  };
}

interface OrderConfirmationEmailProps {
  orderId: string;
  customerName: string;
  totalAmount: number;
  shippingCost?: number | null;
  customsTax?: number | null;
  customsVatRate?: number | null;
  customsSummaryLabel?: string | null;
  shippingCountry?: string | null;
  couponCode?: string | null;
  discountTotal?: number | null;
  paymentMethod?: string;
  banks?: any[];
  items?: OrderItem[];
}

export const OrderConfirmationEmail = ({
  orderId,
  customerName,
  totalAmount,
  shippingCost = 0,
  customsTax = 0,
  customsVatRate = 0,
  customsSummaryLabel,
  shippingCountry = "TR",
  couponCode,
  discountTotal,
  paymentMethod,
  banks = [],
  items = [],
}: OrderConfirmationEmailProps) => {
  const shortOrderId = orderId.split("-")[0].toUpperCase();
  const safeShippingCost = Number(shippingCost || 0);
  const safeCustomsTax = Number(customsTax || 0);
  const subTotal = Math.max(
    0,
    totalAmount - safeShippingCost - safeCustomsTax + (discountTotal || 0)
  );
  
  return (
    <BaseEmailLayout previewText="Siparişiniz başarıyla alındı!" theme="storefront">
      <Heading style={sharedStyles.h2}>Teşekkürler, {customerName}!</Heading>
      <Text style={sharedStyles.text}>
        Siparişiniz başarıyla alındı. Havale/EFT işleminiz onaylandıktan sonra siparişiniz hızla kargoya verilecektir.
      </Text>
      
      <Section style={sharedStyles.sectionStorefront}>
        <Text style={sharedStyles.strongStorefront}>Sipariş Özeti</Text>
        
        {items && items.length > 0 && (
          <div style={{ marginBottom: "20px" }}>
            {items.map((item, index) => {
              const rawImageUrl = item.product?.images?.[0] || "https://images.unsplash.com/photo-1543198126-a8ad8e47fb22?q=80&w=200&auto=format&fit=crop";
              const imageUrl = rawImageUrl.includes("supabase.co") 
                ? `https://www.yucelavize.com/api/image-proxy?url=${encodeURIComponent(rawImageUrl)}`
                : rawImageUrl;
              const productName = item.product?.name || "İsimsiz Ürün";
              const isLast = index === items.length - 1;
              
              return (
                <div key={index} style={{ 
                  display: "flex", 
                  alignItems: "center", 
                  marginBottom: isLast ? "0" : "12px", 
                  borderBottom: isLast ? "none" : "1px solid #99f6e4", 
                  paddingBottom: isLast ? "0" : "12px" 
                }}>
                  <div style={{ flexShrink: 0, marginRight: "16px" }}>
                    <Img 
                      src={imageUrl} 
                      alt={productName} 
                      width="60" 
                      height="60" 
                      style={{ objectFit: "cover", borderRadius: "8px", border: "1px solid #e4e4e7" }} 
                    />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <Text style={{ margin: "0", fontSize: "14px", fontWeight: "bold", color: "#18181b", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {productName}
                    </Text>
                    <Text style={{ margin: "4px 0 0", fontSize: "12px", color: "#71717a" }}>
                      {item.quantity} adet x ₺{(item.unit_price).toLocaleString("tr-TR")}
                    </Text>
                  </div>
                  <div style={{ flexShrink: 0, textAlign: "right", paddingLeft: "12px" }}>
                    <Text style={{ margin: "0", fontSize: "14px", fontWeight: "bold", color: "#18181b" }}>
                      ₺{(item.unit_price * item.quantity).toLocaleString("tr-TR")}
                    </Text>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <Hr style={sharedStyles.sectionHrStorefront} />
        <Text style={sharedStyles.textRow}>
          <span style={sharedStyles.label}>Sipariş Numarası:</span> 
          <span style={sharedStyles.value}>#{shortOrderId}</span>
        </Text>
        
        {couponCode && discountTotal && discountTotal > 0 ? (
          <>
            <Text style={sharedStyles.textRow}>
              <span style={sharedStyles.label}>Ara Toplam:</span> 
              <span style={sharedStyles.value}>₺{subTotal.toLocaleString("tr-TR")}</span>
            </Text>
            <Text style={sharedStyles.textRow}>
              <span style={sharedStyles.label}>
                {shippingCountry && shippingCountry !== "TR"
                  ? `Yurt Dışı Kargo (${shippingCountry}):`
                  : "Kargo:"}
              </span>
              <span style={sharedStyles.value}>
                {safeShippingCost > 0
                  ? `₺${safeShippingCost.toLocaleString("tr-TR")}`
                  : "Ücretsiz"}
              </span>
            </Text>
            {safeCustomsTax > 0 && (
              <Text style={sharedStyles.textRow}>
                <span style={sharedStyles.label}>
                  {customsSummaryLabel ||
                    `Gümrük & KDV (${customsVatRate ? `%${customsVatRate} · ` : ""}DDP)`}
                  :
                </span>
                <span style={sharedStyles.value}>₺{safeCustomsTax.toLocaleString("tr-TR")}</span>
              </Text>
            )}
            <Text style={sharedStyles.textRow}>
              <span style={sharedStyles.label}>İndirim ({couponCode}):</span> 
              <span style={sharedStyles.valueDiscount}>-₺{discountTotal.toLocaleString("tr-TR")}</span>
            </Text>
            <Text style={sharedStyles.textRow}>
              <span style={sharedStyles.label}>Genel Toplam:</span> 
              <span style={sharedStyles.valueTotalStorefront}>₺{totalAmount.toLocaleString("tr-TR")}</span>
            </Text>
          </>
        ) : (
          <>
            {(safeShippingCost > 0 || safeCustomsTax > 0) && (
              <>
                <Text style={sharedStyles.textRow}>
                  <span style={sharedStyles.label}>Ara Toplam:</span>
                  <span style={sharedStyles.value}>₺{subTotal.toLocaleString("tr-TR")}</span>
                </Text>
                {safeShippingCost > 0 && (
                  <Text style={sharedStyles.textRow}>
                    <span style={sharedStyles.label}>
                      Yurt Dışı Kargo ({shippingCountry || "INT"}):
                    </span>
                    <span style={sharedStyles.value}>₺{safeShippingCost.toLocaleString("tr-TR")}</span>
                  </Text>
                )}
                {safeCustomsTax > 0 && (
                  <Text style={sharedStyles.textRow}>
                    <span style={sharedStyles.label}>
                      Gümrük &amp; KDV ({customsVatRate ? `%${customsVatRate} · ` : ""}DDP):
                    </span>
                    <span style={sharedStyles.value}>₺{safeCustomsTax.toLocaleString("tr-TR")}</span>
                  </Text>
                )}
              </>
            )}
            <Text style={sharedStyles.textRow}>
              <span style={sharedStyles.label}>Toplam Tutar:</span> 
              <span style={sharedStyles.valueTotalStorefront}>₺{totalAmount.toLocaleString("tr-TR")}</span>
            </Text>
          </>
        )}
      </Section>
      
      {banks.length > 0 && (
        <Section style={sharedStyles.sectionStorefront}>
          <Text style={{ ...sharedStyles.strongStorefront, marginBottom: "10px" }}>Banka Havalesi İçin Hesap Bilgilerimiz</Text>
          <Text style={sharedStyles.text}>Lütfen toplam tutarı aşağıdaki banka hesaplarından birine havale/EFT yapınız. Açıklama kısmına <strong style={{ color: "#0d9488" }}>sipariş numaranızı ({shortOrderId})</strong> yazmayı unutmayınız.</Text>
          
          {banks.map((bank, index) => (
            <div key={index} style={{ backgroundColor: "#f8fafc", padding: "16px", borderRadius: "8px", border: "1px solid #e2e8f0", marginBottom: "12px" }}>
              <Text style={{ margin: "0 0 8px 0", fontSize: "14px" }}>
                <strong>Banka Adı:</strong> {bank.bankName || "Banka bilgisi yok"}
              </Text>
              <Text style={{ margin: "0 0 8px 0", fontSize: "14px" }}>
                <strong>Alıcı Adı / Şirket Ünvanı:</strong> {bank.accountName || bank.accountHolder || "Alıcı bilgisi yok"}
              </Text>
              <Text style={{ margin: "0", fontSize: "16px", letterSpacing: "1px", fontWeight: "bold", fontFamily: "monospace" }}>
                <strong>IBAN:</strong> {bank.iban || "IBAN bilgisi yok"}
              </Text>
            </div>
          ))}
        </Section>
      )}
      
      <Text style={sharedStyles.text}>
        Siparişinizin durumunu web sitemiz üzerinden hesabınıza giriş yaparak veya sipariş takip sayfamızdan kolayca sorgulayabilirsiniz.
      </Text>

      <Section style={{ textAlign: "center", marginTop: "24px", marginBottom: "24px" }}>
        <Link href="https://www.yucelavize.com/siparis-takip" style={sharedStyles.button}>
          Siparişimi Takip Et
        </Link>
      </Section>
      
      <Hr style={sharedStyles.hr} />
      <Text style={sharedStyles.footer}>
        Havale dekontu veya sorularınız için WhatsApp destek: <strong>+90 543 154 34 57</strong><br />
        Bizi tercih ettiğiniz için teşekkür ederiz.<br />
        <strong>Yücel Avize Ekibi</strong>
      </Text>
    </BaseEmailLayout>
  );
};

export default OrderConfirmationEmail;
