import { Heading, Hr, Section, Text } from "react-email";
import * as React from "react";
import { BaseEmailLayout } from "./base-email-layout";
import { sharedStyles } from "./shared-styles";
import type { CustomOrderItem } from "@/app/actions/custom-orders";

export interface CustomOrderEmailProps {
  orderCode: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  items: CustomOrderItem[];
  productSpecs?: string | null;
  leadTime: string;
  estimatedDeliveryDate?: string | null;
  totalAmount: number;
  requiredDepositAmount?: number;
  depositAmount: number;
  remainingAmount: number;
  paymentMethod?: string | null;
  notes?: string | null;
  banks?: any[];
}

export const CustomOrderEmail = ({
  orderCode,
  customerName,
  customerPhone,
  deliveryAddress,
  items,
  productSpecs,
  leadTime,
  estimatedDeliveryDate,
  totalAmount,
  requiredDepositAmount = 0,
  depositAmount,
  remainingAmount,
  paymentMethod = "Havale / EFT",
  notes,
  banks = [],
}: CustomOrderEmailProps) => {
  return (
    <BaseEmailLayout
      previewText={`Özel Tasarım Sipariş Formunuz (${orderCode}) — Yücel Avize`}
      theme="storefront"
    >
      <Heading style={sharedStyles.h2}>Özel Tasarım Sipariş Formunuz</Heading>
      <Text style={sharedStyles.text}>
        Merhaba <strong>{customerName}</strong>,
      </Text>
      <Text style={sharedStyles.text}>
        <strong>{orderCode}</strong> numaralı özel tasarım sipariş kaydınız oluşturulmuştur. Ürün kalemleri, termin süresi ve ödeme detaylarınızı aşağıda bulabilirsiniz.
      </Text>

      {/* Ürün Kalemleri & Üretim Detayları */}
      <Section style={sharedStyles.sectionStorefront}>
        <Text style={sharedStyles.strongStorefront}>
          Ürün Kalemleri ({items.length})
        </Text>
        <Hr style={sharedStyles.sectionHrStorefront} />

        {items.map((item, idx) => {
          const lineTotal = Number(item.unit_price || 0) * Number(item.quantity || 1);
          const isLast = idx === items.length - 1;
          return (
            <div
              key={idx}
              style={{
                paddingBottom: isLast ? "0" : "12px",
                marginBottom: isLast ? "0" : "12px",
                borderBottom: isLast ? "none" : "1px solid #fecaca",
              }}
            >
              <Text style={{ margin: "0 0 4px", fontSize: "15px", fontWeight: "700", color: "#18181b" }}>
                {idx + 1}. {item.title}
              </Text>
              {(item.dimensions || item.color_finish) && (
                <Text style={{ margin: "0 0 4px", fontSize: "13px", color: "#52525b" }}>
                  {[
                    item.dimensions ? `Ölçü: ${item.dimensions}` : null,
                    item.color_finish ? `Renk/Kaplama: ${item.color_finish}` : null,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </Text>
              )}
              {item.specs && (
                <Text style={{ margin: "0 0 4px", fontSize: "12.5px", color: "#52525b", whiteSpace: "pre-wrap" }}>
                  {item.specs}
                </Text>
              )}
              <Text style={{ margin: "0", fontSize: "13px", color: "#3f3f46" }}>
                {item.quantity} adet × ₺{Number(item.unit_price || 0).toLocaleString("tr-TR")} ={" "}
                <strong style={{ color: "#18181b" }}>₺{lineTotal.toLocaleString("tr-TR")}</strong>
              </Text>
            </div>
          );
        })}

        <Hr style={sharedStyles.sectionHrStorefront} />

        <Text style={sharedStyles.textRow}>
          <span style={sharedStyles.label}>Form Kodu:</span>{" "}
          <span style={sharedStyles.value}>{orderCode}</span>
        </Text>
        <Text style={sharedStyles.textRow}>
          <span style={sharedStyles.label}>Termin Süresi:</span>{" "}
          <span style={sharedStyles.value}>{leadTime}</span>
        </Text>
        {estimatedDeliveryDate && (
          <Text style={sharedStyles.textRow}>
            <span style={sharedStyles.label}>Tahmini Teslim:</span>{" "}
            <span style={sharedStyles.value}>
              {new Date(estimatedDeliveryDate).toLocaleDateString("tr-TR")}
            </span>
          </Text>
        )}

        {productSpecs && (
          <>
            <Hr style={sharedStyles.sectionHrStorefront} />
            <Text style={{ margin: "0 0 6px", fontSize: "13px", fontWeight: "700", color: "#8c1c13" }}>
              Genel Teknik Detaylar
            </Text>
            <Text style={{ margin: "0", fontSize: "14px", lineHeight: "22px", color: "#3f3f46", whiteSpace: "pre-wrap" }}>
              {productSpecs}
            </Text>
          </>
        )}
      </Section>

      {/* Ödeme & Kapora Özeti */}
      <Section style={sharedStyles.sectionStorefront}>
        <Text style={sharedStyles.strongStorefront}>Ödeme ve Kapora Özeti</Text>
        <Hr style={sharedStyles.sectionHrStorefront} />

        <Text style={sharedStyles.textRow}>
          <span style={sharedStyles.label}>Ödeme Yöntemi:</span>{" "}
          <span style={sharedStyles.value}>{paymentMethod}</span>
        </Text>
        <Text style={sharedStyles.textRow}>
          <span style={sharedStyles.label}>Toplam Tutar:</span>{" "}
          <span style={sharedStyles.value}>₺{Number(totalAmount).toLocaleString("tr-TR")}</span>
        </Text>
        {requiredDepositAmount > 0 && (
          <Text style={sharedStyles.textRow}>
            <span style={sharedStyles.label}>Ödenmesi Gereken Kapora:</span>{" "}
            <span style={sharedStyles.value}>
              ₺{Number(requiredDepositAmount).toLocaleString("tr-TR")}
            </span>
          </Text>
        )}
        <Text style={sharedStyles.textRow}>
          <span style={sharedStyles.label}>Alınan Kapora:</span>{" "}
          <span style={sharedStyles.valueDiscount}>
            ₺{Number(depositAmount).toLocaleString("tr-TR")}
          </span>
        </Text>
        {requiredDepositAmount > depositAmount && (
          <Text style={sharedStyles.textRow}>
            <span style={sharedStyles.label}>Bekleyen Kapora Ödemesi:</span>{" "}
            <span style={{ ...sharedStyles.value, color: "#b45309" }}>
              ₺{Number(requiredDepositAmount - depositAmount).toLocaleString("tr-TR")}
            </span>
          </Text>
        )}
        <Hr style={sharedStyles.sectionHrStorefront} />
        <Text style={sharedStyles.textRow}>
          <span style={sharedStyles.label}>Geriye Kalan Toplam Ödeme:</span>{" "}
          <span style={sharedStyles.valueTotalStorefront}>
            ₺{Number(remainingAmount).toLocaleString("tr-TR")}
          </span>
        </Text>
      </Section>

      {/* Teslimat Bilgileri */}
      <Section style={{ padding: "20px", backgroundColor: "#fafafa", borderRadius: "16px", border: "1px solid #e4e4e7", margin: "24px 0" }}>
        <Text style={{ margin: "0 0 8px", fontSize: "15px", fontWeight: "800", color: "#18181b" }}>
          Teslimat Bilgileri
        </Text>
        <Text style={{ margin: "0 0 6px", fontSize: "14px", color: "#3f3f46" }}>
          <strong>Alıcı:</strong> {customerName} ({customerPhone})
        </Text>
        <Text style={{ margin: "0", fontSize: "14px", lineHeight: "22px", color: "#3f3f46", whiteSpace: "pre-wrap" }}>
          <strong>Adres:</strong> {deliveryAddress}
        </Text>
        {notes && (
          <Text style={{ margin: "12px 0 0", fontSize: "13px", lineHeight: "20px", color: "#52525b", whiteSpace: "pre-wrap" }}>
            <strong>Notlar:</strong> {notes}
          </Text>
        )}
      </Section>

      {/* Banka Hesapları (Kalan Ödeme İçin) */}
      {remainingAmount > 0 && banks.length > 0 && (
        <Section style={sharedStyles.sectionStorefront}>
          <Text style={{ ...sharedStyles.strongStorefront, marginBottom: "10px" }}>
            Banka Hesap Bilgilerimiz
          </Text>
          <Text style={{ ...sharedStyles.text, fontSize: "14px", marginBottom: "14px" }}>
            Ödemelerinizde açıklama kısmına <strong>{orderCode}</strong> kodunu yazmanızı rica ederiz.
          </Text>
          {banks.map((bank, index) => (
            <div
              key={index}
              style={{
                backgroundColor: "#ffffff",
                padding: "14px",
                borderRadius: "10px",
                border: "1px solid #fecaca",
                marginBottom: index === banks.length - 1 ? "0" : "10px",
              }}
            >
              <Text style={{ margin: "0 0 4px", fontSize: "14px", color: "#18181b" }}>
                <strong>Banka:</strong> {bank.bankName || "-"}
              </Text>
              <Text style={{ margin: "0 0 4px", fontSize: "14px", color: "#18181b" }}>
                <strong>Alıcı:</strong> {bank.accountName || bank.accountHolder || "-"}
              </Text>
              <Text style={{ margin: "0", fontSize: "15px", fontWeight: "700", fontFamily: "monospace", color: "#8c1c13" }}>
                {bank.iban || "-"}
              </Text>
            </div>
          ))}
        </Section>
      )}

      <Hr style={sharedStyles.hr} />
      <Text style={sharedStyles.footer}>
        Özel üretim siparişinizle ilgili tüm sorularınız için WhatsApp destek hattımız:{" "}
        <strong>+90 543 154 34 57</strong>
        <br />
        Sefaköy Showroom: Kartaltepe, Belediye Cd. No:3, Küçükçekmece / İstanbul
        <br />
        İstoç Showroom: İstoç Toptancılar Çarşısı 4. Ada No:131, Bağcılar / İstanbul
        <br />
        <strong>Yücel Avize</strong> · www.yucelavize.com
      </Text>
    </BaseEmailLayout>
  );
};

export default CustomOrderEmail;
