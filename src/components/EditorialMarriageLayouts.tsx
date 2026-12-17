import React from 'react';
import { AppLanguage, MarriageBiodata } from '../types/biodata';
import { EditorialTemplateId } from '../utils/editorialTemplates';
import { getLanguageMeta } from '../utils/languageFonts';
import { getReligionFieldValues } from '../utils/religionConfig';
import { formatBirthDateForDisplay } from '../utils/smartFieldOptions';
import { getCopy } from '../utils/translations';
import { ReligionEmblem } from './ReligionIcons';

interface EditorialMarriageLayoutProps {
  templateId: EditorialTemplateId;
  data: MarriageBiodata;
  language: AppLanguage;
  midnightPrintFriendly?: boolean;
}

interface RowItem {
  key: string;
  label: string;
  value: string;
}

interface EditorialRowPalette {
  labelColor: string;
  valueColor: string;
  dividerColor?: string;
}

const CompactRows: React.FC<{
  rows: RowItem[];
  palette: EditorialRowPalette;
  isRtl: boolean;
  labelWidth?: string;
  rowPaddingY?: string;
  fontSize?: string;
  showRowBorder?: boolean;
}> = ({
  rows,
  palette,
  isRtl,
  labelWidth = '162px',
  rowPaddingY = '4px',
  fontSize = '13px',
  showRowBorder = false,
}) => {
  const nonEmpty = rows.filter((r) => r.value.trim().length > 0);
  if (nonEmpty.length === 0) return null;

  return (
    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
      <tbody>
        {nonEmpty.map((row, idx) => {
          const borderStyle =
            showRowBorder && idx < nonEmpty.length - 1
              ? `1px solid ${palette.dividerColor || '#E5E7EB'}`
              : 'none';
          return (
            <tr key={row.key} style={{ verticalAlign: 'top', borderBottom: borderStyle }}>
              <td
                style={{
                  width: labelWidth,
                  padding: isRtl
                    ? `${rowPaddingY} 0 ${rowPaddingY} 8px`
                    : `${rowPaddingY} 8px ${rowPaddingY} 0`,
                  fontSize,
                  fontWeight: 600,
                  color: palette.labelColor,
                  lineHeight: 1.48,
                  whiteSpace: 'nowrap',
                  textAlign: isRtl ? 'right' : 'left',
                }}
              >
                {row.label}
              </td>
              <td
                style={{
                  width: '12px',
                  padding: `${rowPaddingY} 3px`,
                  fontSize,
                  fontWeight: 600,
                  color: palette.labelColor,
                  lineHeight: 1.48,
                }}
              >
                :
              </td>
              <td
                style={{
                  padding: `${rowPaddingY} 0`,
                  fontSize,
                  fontWeight: 500,
                  color: palette.valueColor,
                  lineHeight: 1.48,
                  wordBreak: 'break-word',
                  textAlign: isRtl ? 'right' : 'left',
                }}
              >
                {row.value}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
};

function buildSections(data: MarriageBiodata, language: AppLanguage) {
  const copy = getCopy(language);
  const formattedBirthDate = formatBirthDateForDisplay(
    data.birthDate,
    language,
    data.showAge ?? true
  );
  const religionRows = getReligionFieldValues(data, language);

  const personalRows: RowItem[] = [
    { key: 'fullName', label: copy.fullNameLabel, value: data.fullName },
    { key: 'birthDate', label: copy.birthDateLabel, value: formattedBirthDate },
    { key: 'birthTime', label: copy.birthTimeLabel, value: data.birthTime },
    { key: 'birthPlace', label: copy.birthPlaceLabel, value: data.birthPlace },
    { key: 'height', label: copy.heightLabel, value: data.height },
    { key: 'bloodGroup', label: copy.bloodGroupLabel, value: data.bloodGroup },
    ...religionRows.map((r) => ({ key: r.key, label: r.label, value: r.value })),
  ];

  const eduRows: RowItem[] = [
    { key: 'education', label: copy.educationLabel, value: data.education },
    { key: 'occupation', label: copy.occupationLabel, value: data.occupation },
    { key: 'income', label: copy.incomeLabel, value: data.annualIncome },
  ];

  const familyRows: RowItem[] = [
    { key: 'father', label: copy.fatherLabel, value: data.fatherNameOccupation },
    { key: 'mother', label: copy.motherLabel, value: data.motherName },
    { key: 'brothers', label: copy.brothersLabel, value: data.brothers },
    { key: 'sisters', label: copy.sistersLabel, value: data.sisters },
    { key: 'mama', label: copy.mamaLabel, value: data.mamaNameVillage },
    { key: 'expectations', label: copy.expectationsLabel, value: data.expectations },
  ];

  const contactRows: RowItem[] = [
    { key: 'address', label: copy.addressLabel, value: data.address },
    { key: 'mobile', label: copy.mobileLabel, value: data.mobile },
  ];

  const hasPersonal = personalRows.some((r) => r.value.trim().length > 0);
  const hasEdu = eduRows.some((r) => r.value.trim().length > 0);
  const hasFamily = familyRows.some((r) => r.value.trim().length > 0);
  const hasContact = contactRows.some((r) => r.value.trim().length > 0);

  return {
    copy,
    formattedBirthDate,
    religionRows,
    personalRows,
    eduRows,
    familyRows,
    contactRows,
    hasPersonal,
    hasEdu,
    hasFamily,
    hasContact,
  };
}

const PhoneSvg: React.FC<{ color: string }> = ({ color }) => (
  <svg
    width="13"
    height="13"
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    style={{ flexShrink: 0 }}
  >
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
  </svg>
);

const MapPinSvg: React.FC<{ color: string }> = ({ color }) => (
  <svg
    width="13"
    height="13"
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    style={{ flexShrink: 0 }}
  >
    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

/* --------------------------------------------------------------------------
 * 1. Modern Two-Column Split
 * Left dark slate/navy sidebar (circular photo, contact, lifestyle tags)
 * + Right clean white content column
 * -------------------------------------------------------------------------- */
const TwoColumnSplitLayout: React.FC<{ data: MarriageBiodata; language: AppLanguage }> = ({
  data,
  language,
}) => {
  const langMeta = getLanguageMeta(language);
  const isRtl = langMeta.dir === 'rtl';
  const {
    copy,
    formattedBirthDate,
    religionRows,
    personalRows,
    eduRows,
    familyRows,
    hasPersonal,
    hasEdu,
    hasFamily,
    hasContact,
  } = buildSections(data, language);

  const lifestyleTags = [
    data.height.trim(),
    data.bloodGroup.trim() ? `${copy.bloodGroupLabel}: ${data.bloodGroup.trim()}` : '',
    data.birthPlace.trim(),
    religionRows[0]?.value.trim() || '',
    religionRows[1]?.value.trim() || '',
  ].filter(Boolean);

  const rightSectionHeader = (title: string) => (
    <div
      style={{
        marginTop: '14px',
        marginBottom: '8px',
        paddingBottom: '4px',
        borderBottom: '1.5px solid #E2E8F0',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
      }}
    >
      <span
        style={{
          width: '4px',
          height: '15px',
          backgroundColor: '#0284C7',
          borderRadius: '2px',
          flexShrink: 0,
        }}
      />
      <span
        style={{
          fontSize: '14px',
          fontWeight: 700,
          color: '#0F172A',
          fontFamily: langMeta.fontStack,
        }}
      >
        {title}
      </span>
    </div>
  );

  return (
    <div
      style={{
        width: '794px',
        height: '1122px',
        display: 'flex',
        flexDirection: isRtl ? 'row-reverse' : 'row',
        backgroundColor: '#FFFFFF',
        position: 'relative',
        zIndex: 10,
      }}
    >
      {/* Left Dark Slate/Navy Sidebar */}
      <aside
        style={{
          width: '264px',
          height: '1122px',
          flexShrink: 0,
          backgroundColor: '#0F172A',
          color: '#F8FAFC',
          padding: '40px 24px 36px 24px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          borderRight: isRtl ? 'none' : '4px solid #38BDF8',
          borderLeft: isRtl ? '4px solid #38BDF8' : 'none',
        }}
      >
        <div>
          {/* Circular Photo */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
            {data.photoDataUrl ? (
              <div
                style={{
                  width: '164px',
                  height: '164px',
                  borderRadius: '9999px',
                  border: '4px solid #38BDF8',
                  padding: '4px',
                  backgroundColor: '#1E293B',
                  overflow: 'hidden',
                }}
              >
                <img
                  src={data.photoDataUrl}
                  alt={data.fullName || copy.photoAlt}
                  width={164}
                  height={164}
                  loading="eager"
                  decoding="sync"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    borderRadius: '9999px',
                    display: 'block',
                  }}
                />
              </div>
            ) : (
              <div
                style={{
                  width: '124px',
                  height: '124px',
                  borderRadius: '9999px',
                  border: '2px solid #38BDF8',
                  backgroundColor: '#1E293B',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <ReligionEmblem
                  religion={data.religion || 'hindu'}
                  color="#38BDF8"
                  size={44}
                />
              </div>
            )}
          </div>

          {/* Candidate Name in Sidebar */}
          <div style={{ textAlign: 'center', marginBottom: '18px' }}>
            <div
              style={{
                fontSize: '19px',
                fontWeight: 700,
                color: '#FFFFFF',
                lineHeight: 1.32,
                wordBreak: 'break-word',
              }}
            >
              {data.fullName.trim() || copy.a4MarriageSubtitle}
            </div>
            {formattedBirthDate && (
              <div
                style={{
                  marginTop: '6px',
                  fontSize: '12px',
                  fontWeight: 500,
                  color: '#93C5FD',
                }}
              >
                {formattedBirthDate}
              </div>
            )}
            <div
              style={{
                width: '44px',
                height: '2px',
                backgroundColor: '#38BDF8',
                margin: '12px auto 0 auto',
              }}
            />
          </div>

          {/* Lifestyle & Key Attribute Tags */}
          {lifestyleTags.length > 0 && (
            <div style={{ marginTop: '18px' }}>
              <div
                style={{
                  fontSize: '10.5px',
                  fontWeight: 700,
                  color: '#94A3B8',
                  letterSpacing: language === 'en' ? '0.1em' : 'normal',
                  textTransform: language === 'en' ? 'uppercase' : 'none',
                  marginBottom: '8px',
                }}
              >
                {copy.personalSection}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {lifestyleTags.map((tag, idx) => (
                  <span
                    key={idx}
                    style={{
                      display: 'inline-block',
                      padding: '4px 9px',
                      borderRadius: '6px',
                      backgroundColor: '#1E293B',
                      border: '1px solid #334155',
                      fontSize: '11.5px',
                      fontWeight: 600,
                      color: '#E2E8F0',
                      lineHeight: 1.3,
                    }}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Contact Info Block in Sidebar */}
        {hasContact && (
          <div
            style={{
              borderTop: '1px solid #334155',
              paddingTop: '16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
            }}
          >
            <div
              style={{
                fontSize: '11px',
                fontWeight: 700,
                color: '#38BDF8',
                letterSpacing: language === 'en' ? '0.1em' : 'normal',
                textTransform: language === 'en' ? 'uppercase' : 'none',
              }}
            >
              {copy.a4ContactTitle}
            </div>
            {data.mobile.trim() && (
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                <div style={{ marginTop: '2px' }}>
                  <PhoneSvg color="#38BDF8" />
                </div>
                <div
                  style={{
                    fontSize: '12.5px',
                    fontWeight: 600,
                    color: '#F8FAFC',
                    lineHeight: 1.45,
                    wordBreak: 'break-word',
                  }}
                >
                  {data.mobile}
                </div>
              </div>
            )}
            {data.address.trim() && (
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                <div style={{ marginTop: '2px' }}>
                  <MapPinSvg color="#38BDF8" />
                </div>
                <div
                  style={{
                    fontSize: '12px',
                    fontWeight: 400,
                    color: '#CBD5E1',
                    lineHeight: 1.5,
                    wordBreak: 'break-word',
                  }}
                >
                  {data.address}
                </div>
              </div>
            )}
          </div>
        )}
      </aside>

      {/* Right Clean White Content Column */}
      <div
        style={{
          flex: 1,
          minWidth: 0,
          backgroundColor: '#FFFFFF',
          padding: '38px 36px 36px 36px',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingBottom: '12px',
            borderBottom: '1.5px solid #0F172A',
            marginBottom: '6px',
          }}
        >
          <div>
            <div
              style={{
                fontSize: '13.5px',
                fontWeight: 700,
                color: '#0284C7',
                lineHeight: 1.35,
              }}
            >
              {data.headerTitle.trim() || copy.headerTitlePlaceholder}
            </div>
            <div
              style={{
                fontSize: '11.5px',
                fontWeight: 600,
                color: '#64748B',
                marginTop: '2px',
                letterSpacing: language === 'en' ? '0.08em' : 'normal',
              }}
            >
              {copy.a4MarriageSubtitle}
            </div>
          </div>
          <ReligionEmblem religion={data.religion || 'hindu'} color="#0F172A" size={28} />
        </div>

        {hasPersonal && (
          <div>
            {rightSectionHeader(copy.personalSection)}
            <CompactRows
              rows={personalRows}
              palette={{ labelColor: '#475569', valueColor: '#0F172A' }}
              isRtl={isRtl}
              labelWidth="148px"
              rowPaddingY="4px"
              fontSize="12.8px"
            />
          </div>
        )}

        {hasEdu && (
          <div>
            {rightSectionHeader(copy.a4EduWorkTitle)}
            <CompactRows
              rows={eduRows}
              palette={{ labelColor: '#475569', valueColor: '#0F172A' }}
              isRtl={isRtl}
              labelWidth="148px"
              rowPaddingY="4px"
              fontSize="12.8px"
            />
          </div>
        )}

        {hasFamily && (
          <div>
            {rightSectionHeader(copy.a4FamilyTitle)}
            <CompactRows
              rows={familyRows}
              palette={{ labelColor: '#475569', valueColor: '#0F172A' }}
              isRtl={isRtl}
              labelWidth="148px"
              rowPaddingY="4px"
              fontSize="12.8px"
            />
          </div>
        )}
      </div>
    </div>
  );
};

/* --------------------------------------------------------------------------
 * 2. Editorial Minimalist
 * Pure white canvas, ultra-thin accent rules, generous whitespace, high-contrast serif headings
 * -------------------------------------------------------------------------- */
const EditorialMinimalistLayout: React.FC<{ data: MarriageBiodata; language: AppLanguage }> = ({
  data,
  language,
}) => {
  const langMeta = getLanguageMeta(language);
  const isRtl = langMeta.dir === 'rtl';
  const { copy, personalRows, eduRows, familyRows, contactRows, hasPersonal, hasEdu, hasFamily, hasContact } =
    buildSections(data, language);

  const sectionHeading = (title: string) => (
    <div
      style={{
        marginTop: '18px',
        marginBottom: '8px',
        paddingBottom: '4px',
        borderBottom: '1px solid #111827',
      }}
    >
      <span
        style={{
          fontSize: '15px',
          fontWeight: 700,
          color: '#111827',
          fontFamily: langMeta.serifFontStack,
          letterSpacing: language === 'en' ? '0.06em' : 'normal',
        }}
      >
        {title}
      </span>
    </div>
  );

  return (
    <div
      style={{
        width: '794px',
        height: '1122px',
        backgroundColor: '#FFFFFF',
        padding: '48px 56px 44px 56px',
        position: 'relative',
        zIndex: 10,
      }}
    >
      {/* Ultra-thin Top & Bottom Rules */}
      <div
        style={{
          position: 'absolute',
          top: '22px',
          left: '56px',
          right: '56px',
          height: '0.75px',
          backgroundColor: '#D1D5DB',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: '22px',
          left: '56px',
          right: '56px',
          height: '0.75px',
          backgroundColor: '#D1D5DB',
          pointerEvents: 'none',
        }}
      />

      {/* Editorial Masthead */}
      <header
        style={{
          textAlign: 'center',
          paddingBottom: '16px',
          borderBottom: '1px solid #E5E7EB',
          marginBottom: '18px',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            marginBottom: '6px',
          }}
        >
          <ReligionEmblem religion={data.religion || 'hindu'} color="#6B7280" size={20} />
          <span
            style={{
              fontSize: '12px',
              fontWeight: 600,
              color: '#6B7280',
              letterSpacing: language === 'en' ? '0.14em' : 'normal',
            }}
          >
            {data.headerTitle.trim() || copy.headerTitlePlaceholder}
          </span>
        </div>
        <div
          style={{
            fontSize: '24px',
            fontWeight: 700,
            color: '#111827',
            fontFamily: langMeta.serifFontStack,
            lineHeight: 1.28,
          }}
        >
          {data.fullName.trim() || copy.a4MarriageSubtitle}
        </div>
        <div
          style={{
            marginTop: '4px',
            fontSize: '11.5px',
            fontWeight: 500,
            color: '#6B7280',
            letterSpacing: language === 'en' ? '0.16em' : 'normal',
            textTransform: language === 'en' ? 'uppercase' : 'none',
          }}
        >
          {copy.a4MarriageSubtitle}
        </div>
      </header>

      {/* Personal Info + Portrait */}
      <div style={{ display: 'flex', gap: '28px', alignItems: 'flex-start' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          {sectionHeading(copy.personalSection)}
          {hasPersonal && (
            <CompactRows
              rows={personalRows}
              palette={{ labelColor: '#6B7280', valueColor: '#111827', dividerColor: '#F3F4F6' }}
              isRtl={isRtl}
              labelWidth="156px"
              rowPaddingY="4.5px"
              fontSize="13.2px"
              showRowBorder
            />
          )}
        </div>

        {data.photoDataUrl && (
          <div style={{ flexShrink: 0, marginTop: '20px' }}>
            <div
              style={{
                width: data.photoShape === 'circle' ? '164px' : '168px',
                height: data.photoShape === 'circle' ? '164px' : '220px',
                borderRadius: data.photoShape === 'circle' ? '9999px' : '2px',
                border: '1px solid #D1D5DB',
                padding: '4px',
                backgroundColor: '#FFFFFF',
                overflow: 'hidden',
              }}
            >
              <img
                src={data.photoDataUrl}
                alt={data.fullName || copy.photoAlt}
                width={168}
                height={data.photoShape === 'circle' ? 164 : 220}
                loading="eager"
                decoding="sync"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  borderRadius: data.photoShape === 'circle' ? '9999px' : '0px',
                  display: 'block',
                }}
              />
            </div>
          </div>
        )}
      </div>

      {hasEdu && (
        <div>
          {sectionHeading(copy.a4EduWorkTitle)}
          <CompactRows
            rows={eduRows}
            palette={{ labelColor: '#6B7280', valueColor: '#111827', dividerColor: '#F3F4F6' }}
            isRtl={isRtl}
            labelWidth="156px"
            rowPaddingY="4.5px"
            fontSize="13.2px"
            showRowBorder
          />
        </div>
      )}

      {hasFamily && (
        <div>
          {sectionHeading(copy.a4FamilyTitle)}
          <CompactRows
            rows={familyRows}
            palette={{ labelColor: '#6B7280', valueColor: '#111827', dividerColor: '#F3F4F6' }}
            isRtl={isRtl}
            labelWidth="156px"
            rowPaddingY="4.5px"
            fontSize="13.2px"
            showRowBorder
          />
        </div>
      )}

      {hasContact && (
        <div>
          {sectionHeading(copy.a4ContactTitle)}
          <CompactRows
            rows={contactRows}
            palette={{ labelColor: '#6B7280', valueColor: '#111827', dividerColor: '#F3F4F6' }}
            isRtl={isRtl}
            labelWidth="156px"
            rowPaddingY="4.5px"
            fontSize="13.2px"
            showRowBorder
          />
        </div>
      )}
    </div>
  );
};

/* --------------------------------------------------------------------------
 * 3. Soft Pastel Arch
 * Soft sage green / blush beige palette with arch-shaped portrait frame & rounded section dividers
 * -------------------------------------------------------------------------- */
const SoftPastelArchLayout: React.FC<{ data: MarriageBiodata; language: AppLanguage }> = ({
  data,
  language,
}) => {
  const langMeta = getLanguageMeta(language);
  const isRtl = langMeta.dir === 'rtl';
  const { copy, personalRows, eduRows, familyRows, contactRows, hasPersonal, hasEdu, hasFamily, hasContact } =
    buildSections(data, language);

  const archSectionHeading = (title: string) => (
    <div
      style={{
        marginTop: '14px',
        marginBottom: '8px',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
      }}
    >
      <span
        style={{
          display: 'inline-block',
          padding: '4px 14px',
          borderRadius: '9999px',
          backgroundColor: '#E5EFE7',
          border: '1px solid #C2D6C6',
          fontSize: '13.5px',
          fontWeight: 700,
          color: '#345342',
          fontFamily: langMeta.serifFontStack,
        }}
      >
        {title}
      </span>
      <div
        style={{
          flex: 1,
          height: '2px',
          borderRadius: '9999px',
          backgroundColor: '#E5D8CE',
        }}
      />
    </div>
  );

  return (
    <div
      style={{
        width: '794px',
        height: '1122px',
        backgroundColor: '#FAF5EE',
        padding: '44px 48px 40px 48px',
        position: 'relative',
        zIndex: 10,
      }}
    >
      {/* Rounded Outer Pastel Frame */}
      <div
        style={{
          position: 'absolute',
          inset: '16px',
          borderRadius: '20px',
          border: '1.5px solid #C7D7CB',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: '22px',
          borderRadius: '16px',
          border: '1px solid #EBDCD3',
          pointerEvents: 'none',
        }}
      />

      {/* Top Soft Pastel Banner Header */}
      <header
        style={{
          textAlign: 'center',
          marginBottom: '14px',
          paddingBottom: '12px',
          borderBottom: '2px solid #DFCFC4',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '4px' }}>
          <ReligionEmblem religion={data.religion || 'hindu'} color="#4B6B58" size={28} />
        </div>
        <div
          style={{
            fontSize: '16.5px',
            fontWeight: 700,
            color: '#4B6B58',
            fontFamily: langMeta.serifFontStack,
            lineHeight: 1.35,
          }}
        >
          {data.headerTitle.trim() || copy.headerTitlePlaceholder}
        </div>
        <div
          style={{
            marginTop: '3px',
            fontSize: '12px',
            fontWeight: 600,
            color: '#9F6D61',
            letterSpacing: language === 'en' ? '0.09em' : 'normal',
          }}
        >
          {copy.a4MarriageSubtitle}
        </div>
      </header>

      {/* Personal Details + Arch Portrait Frame */}
      <div style={{ display: 'flex', gap: '22px', alignItems: 'flex-start' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          {archSectionHeading(copy.personalSection)}
          {hasPersonal && (
            <CompactRows
              rows={personalRows}
              palette={{ labelColor: '#5B675E', valueColor: '#26332B' }}
              isRtl={isRtl}
              labelWidth="158px"
              rowPaddingY="4px"
              fontSize="13.2px"
            />
          )}
        </div>

        {data.photoDataUrl && (
          <div style={{ flexShrink: 0, marginTop: '14px' }}>
            <div
              style={{
                width: '182px',
                height: '240px',
                borderRadius: '999px 999px 14px 14px',
                border: '2.5px solid #4B6B58',
                padding: '5px',
                backgroundColor: '#FFFFFF',
                overflow: 'hidden',
              }}
            >
              <img
                src={data.photoDataUrl}
                alt={data.fullName || copy.photoAlt}
                width={172}
                height={230}
                loading="eager"
                decoding="sync"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  borderRadius: '999px 999px 10px 10px',
                  display: 'block',
                }}
              />
            </div>
          </div>
        )}
      </div>

      {hasEdu && (
        <div>
          {archSectionHeading(copy.a4EduWorkTitle)}
          <CompactRows
            rows={eduRows}
            palette={{ labelColor: '#5B675E', valueColor: '#26332B' }}
            isRtl={isRtl}
            labelWidth="158px"
            rowPaddingY="4px"
            fontSize="13.2px"
          />
        </div>
      )}

      {hasFamily && (
        <div>
          {archSectionHeading(copy.a4FamilyTitle)}
          <CompactRows
            rows={familyRows}
            palette={{ labelColor: '#5B675E', valueColor: '#26332B' }}
            isRtl={isRtl}
            labelWidth="158px"
            rowPaddingY="4px"
            fontSize="13.2px"
          />
        </div>
      )}

      {hasContact && (
        <div>
          {archSectionHeading(copy.a4ContactTitle)}
          <CompactRows
            rows={contactRows}
            palette={{ labelColor: '#5B675E', valueColor: '#26332B' }}
            isRtl={isRtl}
            labelWidth="158px"
            rowPaddingY="4px"
            fontSize="13.2px"
          />
        </div>
      )}
    </div>
  );
};

/* --------------------------------------------------------------------------
 * 4. Clean Card Grid
 * Light neutral background with crisp white shadowed info cards
 * -------------------------------------------------------------------------- */
const CleanCardGridLayout: React.FC<{ data: MarriageBiodata; language: AppLanguage }> = ({
  data,
  language,
}) => {
  const langMeta = getLanguageMeta(language);
  const isRtl = langMeta.dir === 'rtl';
  const {
    copy,
    formattedBirthDate,
    personalRows,
    eduRows,
    familyRows,
    contactRows,
    hasPersonal,
    hasEdu,
    hasFamily,
    hasContact,
  } = buildSections(data, language);

  const cardStyle: React.CSSProperties = {
    backgroundColor: '#FFFFFF',
    borderRadius: '12px',
    border: '1px solid #E5E7EB',
    boxShadow: '0 2px 8px rgba(15, 23, 42, 0.05)',
    padding: '13px 18px',
  };

  const cardTitleStyle: React.CSSProperties = {
    fontSize: '13.5px',
    fontWeight: 700,
    color: '#1E293B',
    paddingBottom: '6px',
    marginBottom: '6px',
    borderBottom: '1.5px solid #EEF2FF',
    display: 'flex',
    alignItems: 'center',
    gap: '7px',
  };

  const quickChips = [
    formattedBirthDate,
    data.height.trim(),
    data.birthPlace.trim(),
  ].filter(Boolean);

  return (
    <div
      style={{
        width: '794px',
        height: '1122px',
        backgroundColor: '#F3F4F6',
        padding: '26px 28px 24px 28px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        position: 'relative',
        zIndex: 10,
      }}
    >
      {/* Top Profile Header Card */}
      <div
        style={{
          ...cardStyle,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '18px',
          padding: '16px 20px',
          borderTop: '4px solid #4F46E5',
        }}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <ReligionEmblem religion={data.religion || 'hindu'} color="#4F46E5" size={22} />
            <span style={{ fontSize: '12.5px', fontWeight: 700, color: '#4F46E5' }}>
              {data.headerTitle.trim() || copy.headerTitlePlaceholder}
            </span>
          </div>
          <div
            style={{
              fontSize: '22px',
              fontWeight: 700,
              color: '#0F172A',
              lineHeight: 1.28,
              wordBreak: 'break-word',
            }}
          >
            {data.fullName.trim() || copy.a4MarriageSubtitle}
          </div>
          <div
            style={{
              marginTop: '3px',
              fontSize: '11.5px',
              fontWeight: 600,
              color: '#64748B',
              letterSpacing: language === 'en' ? '0.07em' : 'normal',
            }}
          >
            {copy.a4MarriageSubtitle}
          </div>
          {quickChips.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '10px' }}>
              {quickChips.map((chip, idx) => (
                <span
                  key={idx}
                  style={{
                    display: 'inline-block',
                    padding: '3px 9px',
                    borderRadius: '6px',
                    backgroundColor: '#EEF2FF',
                    border: '1px solid #C7D2FE',
                    fontSize: '11.5px',
                    fontWeight: 600,
                    color: '#312E81',
                  }}
                >
                  {chip}
                </span>
              ))}
            </div>
          )}
        </div>

        {data.photoDataUrl && (
          <div
            style={{
              width: data.photoShape === 'circle' ? '116px' : '106px',
              height: data.photoShape === 'circle' ? '116px' : '136px',
              flexShrink: 0,
              borderRadius: data.photoShape === 'circle' ? '9999px' : '10px',
              border: '2.5px solid #C7D2FE',
              overflow: 'hidden',
              backgroundColor: '#FFFFFF',
            }}
          >
            <img
              src={data.photoDataUrl}
              alt={data.fullName || copy.photoAlt}
              width={116}
              height={136}
              loading="eager"
              decoding="sync"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                display: 'block',
              }}
            />
          </div>
        )}
      </div>

      {/* Personal Info Card */}
      {hasPersonal && (
        <div style={cardStyle}>
          <div style={cardTitleStyle}>
            <span
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '9999px',
                backgroundColor: '#4F46E5',
              }}
            />
            <span>{copy.personalSection}</span>
          </div>
          <CompactRows
            rows={personalRows}
            palette={{ labelColor: '#64748B', valueColor: '#0F172A' }}
            isRtl={isRtl}
            labelWidth="168px"
            rowPaddingY="3.5px"
            fontSize="12.8px"
          />
        </div>
      )}

      {/* 2-Column Middle Grid: Education & Career Card + Contact Card */}
      {(hasEdu || hasContact) && (
        <div style={{ display: 'flex', gap: '12px', alignItems: 'stretch' }}>
          {hasEdu && (
            <div style={{ ...cardStyle, flex: 1.25, minWidth: 0 }}>
              <div style={cardTitleStyle}>
                <span
                  style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '9999px',
                    backgroundColor: '#0EA5E9',
                  }}
                />
                <span>{copy.a4EduWorkTitle}</span>
              </div>
              <CompactRows
                rows={eduRows}
                palette={{ labelColor: '#64748B', valueColor: '#0F172A' }}
                isRtl={isRtl}
                labelWidth="112px"
                rowPaddingY="3.5px"
                fontSize="12.4px"
              />
            </div>
          )}

          {hasContact && (
            <div style={{ ...cardStyle, flex: 1, minWidth: 0 }}>
              <div style={cardTitleStyle}>
                <span
                  style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '9999px',
                    backgroundColor: '#10B981',
                  }}
                />
                <span>{copy.a4ContactTitle}</span>
              </div>
              <CompactRows
                rows={contactRows}
                palette={{ labelColor: '#64748B', valueColor: '#0F172A' }}
                isRtl={isRtl}
                labelWidth="82px"
                rowPaddingY="3.5px"
                fontSize="12.4px"
              />
            </div>
          )}
        </div>
      )}

      {/* Family & Expectations Card */}
      {hasFamily && (
        <div style={cardStyle}>
          <div style={cardTitleStyle}>
            <span
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '9999px',
                backgroundColor: '#F59E0B',
              }}
            />
            <span>{copy.a4FamilyTitle}</span>
          </div>
          <CompactRows
            rows={familyRows}
            palette={{ labelColor: '#64748B', valueColor: '#0F172A' }}
            isRtl={isRtl}
            labelWidth="168px"
            rowPaddingY="3.5px"
            fontSize="12.8px"
          />
        </div>
      )}
    </div>
  );
};

/* --------------------------------------------------------------------------
 * 5. Subtle Ivory & Gold
 * Warm ivory background with minimal geometric corner accents
 * -------------------------------------------------------------------------- */
const SubtleIvoryGoldLayout: React.FC<{ data: MarriageBiodata; language: AppLanguage }> = ({
  data,
  language,
}) => {
  const langMeta = getLanguageMeta(language);
  const isRtl = langMeta.dir === 'rtl';
  const { copy, personalRows, eduRows, familyRows, contactRows, hasPersonal, hasEdu, hasFamily, hasContact } =
    buildSections(data, language);

  const sectionHeading = (title: string) => (
    <div
      style={{
        marginTop: '14px',
        marginBottom: '7px',
        paddingBottom: '4px',
        borderBottom: '1px solid #DECFA8',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
      }}
    >
      <svg width="9" height="9" viewBox="0 0 12 12" aria-hidden="true" style={{ flexShrink: 0 }}>
        <polygon points="6,0 12,6 6,12 0,6" fill="#B68D40" />
      </svg>
      <span
        style={{
          fontSize: '14.5px',
          fontWeight: 700,
          color: '#292524',
          fontFamily: langMeta.serifFontStack,
        }}
      >
        {title}
      </span>
    </div>
  );

  return (
    <div
      style={{
        width: '794px',
        height: '1122px',
        backgroundColor: '#FCF9F2',
        padding: '44px 50px 40px 50px',
        position: 'relative',
        zIndex: 10,
      }}
    >
      {/* Minimal Geometric Corner Accents */}
      <div
        style={{
          position: 'absolute',
          inset: '20px',
          border: '1px solid #EAE0CC',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: '16px',
          left: '16px',
          width: '28px',
          height: '28px',
          borderTop: '2.5px solid #B68D40',
          borderLeft: '2.5px solid #B68D40',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: '16px',
          right: '16px',
          width: '28px',
          height: '28px',
          borderTop: '2.5px solid #B68D40',
          borderRight: '2.5px solid #B68D40',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: '16px',
          left: '16px',
          width: '28px',
          height: '28px',
          borderBottom: '2.5px solid #B68D40',
          borderLeft: '2.5px solid #B68D40',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: '16px',
          right: '16px',
          width: '28px',
          height: '28px',
          borderBottom: '2.5px solid #B68D40',
          borderRight: '2.5px solid #B68D40',
          pointerEvents: 'none',
        }}
      />

      {/* Minimal Header */}
      <header
        style={{
          textAlign: 'center',
          paddingBottom: '12px',
          borderBottom: '1.5px solid #DECFA8',
          marginBottom: '12px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '4px' }}>
          <ReligionEmblem religion={data.religion || 'hindu'} color="#B68D40" size={26} />
        </div>
        <div
          style={{
            fontSize: '17px',
            fontWeight: 700,
            color: '#292524',
            fontFamily: langMeta.serifFontStack,
            lineHeight: 1.38,
          }}
        >
          {data.headerTitle.trim() || copy.headerTitlePlaceholder}
        </div>
        <div
          style={{
            marginTop: '3px',
            fontSize: '12px',
            fontWeight: 600,
            color: '#9A742E',
            letterSpacing: language === 'en' ? '0.12em' : 'normal',
          }}
        >
          {copy.a4MarriageSubtitle}
        </div>
      </header>

      <div style={{ display: 'flex', gap: '22px', alignItems: 'flex-start' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          {sectionHeading(copy.personalSection)}
          {hasPersonal && (
            <CompactRows
              rows={personalRows}
              palette={{ labelColor: '#6B5D4D', valueColor: '#1C1917' }}
              isRtl={isRtl}
              labelWidth="162px"
              rowPaddingY="4.2px"
              fontSize="13.3px"
            />
          )}
        </div>

        {data.photoDataUrl && (
          <div style={{ flexShrink: 0, marginTop: '14px' }}>
            <div
              style={{
                width: data.photoShape === 'circle' ? '176px' : '182px',
                height: data.photoShape === 'circle' ? '176px' : '242px',
                borderRadius: data.photoShape === 'circle' ? '9999px' : '6px',
                border: '2px solid #B68D40',
                padding: '4px',
                backgroundColor: '#FFFFFF',
                overflow: 'hidden',
              }}
            >
              <img
                src={data.photoDataUrl}
                alt={data.fullName || copy.photoAlt}
                width={182}
                height={data.photoShape === 'circle' ? 176 : 242}
                loading="eager"
                decoding="sync"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  borderRadius: data.photoShape === 'circle' ? '9999px' : '3px',
                  display: 'block',
                }}
              />
            </div>
          </div>
        )}
      </div>

      {hasEdu && (
        <div>
          {sectionHeading(copy.a4EduWorkTitle)}
          <CompactRows
            rows={eduRows}
            palette={{ labelColor: '#6B5D4D', valueColor: '#1C1917' }}
            isRtl={isRtl}
            labelWidth="162px"
            rowPaddingY="4.2px"
            fontSize="13.3px"
          />
        </div>
      )}

      {hasFamily && (
        <div>
          {sectionHeading(copy.a4FamilyTitle)}
          <CompactRows
            rows={familyRows}
            palette={{ labelColor: '#6B5D4D', valueColor: '#1C1917' }}
            isRtl={isRtl}
            labelWidth="162px"
            rowPaddingY="4.2px"
            fontSize="13.3px"
          />
        </div>
      )}

      {hasContact && (
        <div>
          {sectionHeading(copy.a4ContactTitle)}
          <CompactRows
            rows={contactRows}
            palette={{ labelColor: '#6B5D4D', valueColor: '#1C1917' }}
            isRtl={isRtl}
            labelWidth="162px"
            rowPaddingY="4.2px"
            fontSize="13.3px"
          />
        </div>
      )}
    </div>
  );
};

/* --------------------------------------------------------------------------
 * 6. Monochrome Sharp
 * High-fashion black, white, and cool grey typography-first layout
 * -------------------------------------------------------------------------- */
const MonochromeSharpLayout: React.FC<{ data: MarriageBiodata; language: AppLanguage }> = ({
  data,
  language,
}) => {
  const langMeta = getLanguageMeta(language);
  const isRtl = langMeta.dir === 'rtl';
  const { copy, personalRows, eduRows, familyRows, contactRows, hasPersonal, hasEdu, hasFamily, hasContact } =
    buildSections(data, language);

  const sharpHeading = (indexNum: string, title: string) => (
    <div
      style={{
        marginTop: '14px',
        marginBottom: '8px',
        padding: '4px 0',
        borderBottom: '2px solid #09090B',
        display: 'flex',
        alignItems: 'baseline',
        gap: '8px',
      }}
    >
      <span
        style={{
          fontSize: '11.5px',
          fontWeight: 700,
          color: '#71717A',
          letterSpacing: '0.08em',
        }}
      >
        {indexNum}
      </span>
      <span
        style={{
          fontSize: '14px',
          fontWeight: 700,
          color: '#09090B',
          letterSpacing: language === 'en' ? '0.06em' : 'normal',
          textTransform: language === 'en' ? 'uppercase' : 'none',
        }}
      >
        {title}
      </span>
    </div>
  );

  return (
    <div
      style={{
        width: '794px',
        height: '1122px',
        backgroundColor: '#FFFFFF',
        padding: '38px 46px 36px 46px',
        position: 'relative',
        zIndex: 10,
      }}
    >
      {/* Top 5px Obsidian Bar */}
      <div
        style={{
          position: 'absolute',
          top: '18px',
          left: '46px',
          right: '46px',
          height: '5px',
          backgroundColor: '#09090B',
          pointerEvents: 'none',
        }}
      />

      {/* High-Contrast Typographic Header */}
      <header
        style={{
          paddingTop: '6px',
          paddingBottom: '14px',
          borderBottom: '1px solid #D4D4D8',
          marginBottom: '14px',
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: '16px',
        }}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              fontSize: '11.5px',
              fontWeight: 700,
              color: '#71717A',
              letterSpacing: language === 'en' ? '0.14em' : 'normal',
              textTransform: language === 'en' ? 'uppercase' : 'none',
              marginBottom: '4px',
            }}
          >
            {data.headerTitle.trim() || copy.headerTitlePlaceholder}
          </div>
          <div
            style={{
              fontSize: '25px',
              fontWeight: 800,
              color: '#09090B',
              lineHeight: 1.18,
              wordBreak: 'break-word',
            }}
          >
            {data.fullName.trim() || copy.a4MarriageSubtitle}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: '#F4F4F5',
            padding: '6px 12px',
            flexShrink: 0,
          }}
        >
          <ReligionEmblem religion={data.religion || 'hindu'} color="#09090B" size={18} />
          <span
            style={{
              fontSize: '11px',
              fontWeight: 700,
              color: '#18181B',
              letterSpacing: language === 'en' ? '0.1em' : 'normal',
            }}
          >
            {copy.a4MarriageSubtitle}
          </span>
        </div>
      </header>

      <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-start' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          {sharpHeading('01', copy.personalSection)}
          {hasPersonal && (
            <CompactRows
              rows={personalRows}
              palette={{ labelColor: '#52525B', valueColor: '#09090B', dividerColor: '#E4E4E7' }}
              isRtl={isRtl}
              labelWidth="156px"
              rowPaddingY="4.2px"
              fontSize="13px"
              showRowBorder
            />
          )}
        </div>

        {data.photoDataUrl && (
          <div style={{ flexShrink: 0, marginTop: '14px' }}>
            <div
              style={{
                width: data.photoShape === 'circle' ? '168px' : '176px',
                height: data.photoShape === 'circle' ? '168px' : '236px',
                borderRadius: data.photoShape === 'circle' ? '9999px' : '0px',
                border: '2px solid #09090B',
                padding: '3px',
                backgroundColor: '#F4F4F5',
                overflow: 'hidden',
              }}
            >
              <img
                src={data.photoDataUrl}
                alt={data.fullName || copy.photoAlt}
                width={176}
                height={data.photoShape === 'circle' ? 168 : 236}
                loading="eager"
                decoding="sync"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  borderRadius: data.photoShape === 'circle' ? '9999px' : '0px',
                  display: 'block',
                }}
              />
            </div>
          </div>
        )}
      </div>

      {hasEdu && (
        <div>
          {sharpHeading('02', copy.a4EduWorkTitle)}
          <CompactRows
            rows={eduRows}
            palette={{ labelColor: '#52525B', valueColor: '#09090B', dividerColor: '#E4E4E7' }}
            isRtl={isRtl}
            labelWidth="156px"
            rowPaddingY="4.2px"
            fontSize="13px"
            showRowBorder
          />
        </div>
      )}

      {hasFamily && (
        <div>
          {sharpHeading('03', copy.a4FamilyTitle)}
          <CompactRows
            rows={familyRows}
            palette={{ labelColor: '#52525B', valueColor: '#09090B', dividerColor: '#E4E4E7' }}
            isRtl={isRtl}
            labelWidth="156px"
            rowPaddingY="4.2px"
            fontSize="13px"
            showRowBorder
          />
        </div>
      )}

      {hasContact && (
        <div>
          {sharpHeading('04', copy.a4ContactTitle)}
          <CompactRows
            rows={contactRows}
            palette={{ labelColor: '#52525B', valueColor: '#09090B', dividerColor: '#E4E4E7' }}
            isRtl={isRtl}
            labelWidth="156px"
            rowPaddingY="4.2px"
            fontSize="13px"
            showRowBorder
          />
        </div>
      )}
    </div>
  );
};

/* --------------------------------------------------------------------------
 * 7. Terracotta & Cream
 * Warm cream canvas with muted terracotta headings & thin line-art accents
 * -------------------------------------------------------------------------- */
const TerracottaCreamLayout: React.FC<{ data: MarriageBiodata; language: AppLanguage }> = ({
  data,
  language,
}) => {
  const langMeta = getLanguageMeta(language);
  const isRtl = langMeta.dir === 'rtl';
  const { copy, personalRows, eduRows, familyRows, contactRows, hasPersonal, hasEdu, hasFamily, hasContact } =
    buildSections(data, language);

  const lineArtHeading = (title: string) => (
    <div
      style={{
        marginTop: '14px',
        marginBottom: '8px',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
      }}
    >
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
        <circle cx="8" cy="8" r="6" stroke="#C2654A" strokeWidth="1.2" />
        <circle cx="8" cy="8" r="2" fill="#A84B31" />
      </svg>
      <span
        style={{
          fontSize: '14.5px',
          fontWeight: 700,
          color: '#A84B31',
          fontFamily: langMeta.serifFontStack,
          whiteSpace: 'nowrap',
        }}
      >
        {title}
      </span>
      <div
        style={{
          flex: 1,
          height: '1px',
          backgroundColor: '#DFC4B2',
        }}
      />
    </div>
  );

  return (
    <div
      style={{
        width: '794px',
        height: '1122px',
        backgroundColor: '#FBF6EF',
        padding: '44px 48px 40px 48px',
        position: 'relative',
        zIndex: 10,
      }}
    >
      {/* Thin Terracotta Hairline Frame & Minimal Line-Art Corner Curves */}
      <div
        style={{
          position: 'absolute',
          inset: '18px',
          border: '1px solid #E6D2C2',
          pointerEvents: 'none',
        }}
      />
      <svg
        width="56"
        height="56"
        viewBox="0 0 56 56"
        fill="none"
        aria-hidden="true"
        style={{ position: 'absolute', top: '18px', left: '18px', pointerEvents: 'none' }}
      >
        <path d="M1 40 C1 18, 18 1, 40 1" stroke="#C2654A" strokeWidth="1.5" />
        <path d="M1 26 C1 12, 12 1, 26 1" stroke="#DFC4B2" strokeWidth="1" />
      </svg>
      <svg
        width="56"
        height="56"
        viewBox="0 0 56 56"
        fill="none"
        aria-hidden="true"
        style={{ position: 'absolute', bottom: '18px', right: '18px', pointerEvents: 'none' }}
      >
        <path d="M55 16 C55 38, 38 55, 16 55" stroke="#C2654A" strokeWidth="1.5" />
        <path d="M55 30 C55 44, 44 55, 30 55" stroke="#DFC4B2" strokeWidth="1" />
      </svg>

      {/* Warm Terracotta Header */}
      <header
        style={{
          textAlign: 'center',
          paddingBottom: '12px',
          borderBottom: '1px solid #E3C9B7',
          marginBottom: '12px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '4px' }}>
          <ReligionEmblem religion={data.religion || 'hindu'} color="#A84B31" size={28} />
        </div>
        <div
          style={{
            fontSize: '17px',
            fontWeight: 700,
            color: '#A84B31',
            fontFamily: langMeta.serifFontStack,
            lineHeight: 1.38,
          }}
        >
          {data.headerTitle.trim() || copy.headerTitlePlaceholder}
        </div>
        <div
          style={{
            marginTop: '3px',
            fontSize: '12px',
            fontWeight: 600,
            color: '#7C584C',
            letterSpacing: language === 'en' ? '0.1em' : 'normal',
          }}
        >
          {copy.a4MarriageSubtitle}
        </div>
      </header>

      <div style={{ display: 'flex', gap: '22px', alignItems: 'flex-start' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          {lineArtHeading(copy.personalSection)}
          {hasPersonal && (
            <CompactRows
              rows={personalRows}
              palette={{ labelColor: '#6E5A52', valueColor: '#2C221E' }}
              isRtl={isRtl}
              labelWidth="160px"
              rowPaddingY="4.2px"
              fontSize="13.2px"
            />
          )}
        </div>

        {data.photoDataUrl && (
          <div style={{ flexShrink: 0, marginTop: '14px' }}>
            <div
              style={{
                width: data.photoShape === 'circle' ? '176px' : '180px',
                height: data.photoShape === 'circle' ? '176px' : '242px',
                borderRadius: data.photoShape === 'circle' ? '9999px' : '10px',
                border: '2px solid #C2654A',
                padding: '4px',
                backgroundColor: '#FFFFFF',
                overflow: 'hidden',
              }}
            >
              <img
                src={data.photoDataUrl}
                alt={data.fullName || copy.photoAlt}
                width={180}
                height={data.photoShape === 'circle' ? 176 : 242}
                loading="eager"
                decoding="sync"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  borderRadius: data.photoShape === 'circle' ? '9999px' : '6px',
                  display: 'block',
                }}
              />
            </div>
          </div>
        )}
      </div>

      {hasEdu && (
        <div>
          {lineArtHeading(copy.a4EduWorkTitle)}
          <CompactRows
            rows={eduRows}
            palette={{ labelColor: '#6E5A52', valueColor: '#2C221E' }}
            isRtl={isRtl}
            labelWidth="160px"
            rowPaddingY="4.2px"
            fontSize="13.2px"
          />
        </div>
      )}

      {hasFamily && (
        <div>
          {lineArtHeading(copy.a4FamilyTitle)}
          <CompactRows
            rows={familyRows}
            palette={{ labelColor: '#6E5A52', valueColor: '#2C221E' }}
            isRtl={isRtl}
            labelWidth="160px"
            rowPaddingY="4.2px"
            fontSize="13.2px"
          />
        </div>
      )}

      {hasContact && (
        <div>
          {lineArtHeading(copy.a4ContactTitle)}
          <CompactRows
            rows={contactRows}
            palette={{ labelColor: '#6E5A52', valueColor: '#2C221E' }}
            isRtl={isRtl}
            labelWidth="160px"
            rowPaddingY="4.2px"
            fontSize="13.2px"
          />
        </div>
      )}
    </div>
  );
};

/* --------------------------------------------------------------------------
 * 8. Midnight Luxury
 * Deep navy/charcoal background with crisp ivory text & gold dividers
 * Supports Print-Friendly Light Ivory mode for inkjets
 * -------------------------------------------------------------------------- */
const MidnightLuxuryLayout: React.FC<{
  data: MarriageBiodata;
  language: AppLanguage;
  printFriendly: boolean;
}> = ({ data, language, printFriendly }) => {
  const langMeta = getLanguageMeta(language);
  const isRtl = langMeta.dir === 'rtl';
  const { copy, personalRows, eduRows, familyRows, contactRows, hasPersonal, hasEdu, hasFamily, hasContact } =
    buildSections(data, language);

  const theme = printFriendly
    ? {
        bg: '#FFFDF7',
        outerBorder: '#B8860B',
        innerBorder: '#E7D8B1',
        gold: '#9A6F09',
        titleText: '#0F172A',
        labelText: '#475569',
        valueText: '#0F172A',
        sectionBg: '#F8F4EA',
        photoBg: '#FFFFFF',
      }
    : {
        bg: '#0F172A',
        outerBorder: '#D4AF37',
        innerBorder: '#334155',
        gold: '#E5C158',
        titleText: '#F8F5EE',
        labelText: '#CBD5E1',
        valueText: '#F8F5EE',
        sectionBg: '#162036',
        photoBg: '#1E293B',
      };

  const luxurySectionHeading = (title: string) => (
    <div
      style={{
        marginTop: '14px',
        marginBottom: '8px',
        padding: '5px 12px',
        backgroundColor: theme.sectionBg,
        borderBottom: `1.5px solid ${theme.gold}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}
    >
      <span
        style={{
          fontSize: '14px',
          fontWeight: 700,
          color: theme.gold,
          fontFamily: langMeta.serifFontStack,
          letterSpacing: language === 'en' ? '0.04em' : 'normal',
        }}
      >
        {title}
      </span>
      <svg width="8" height="8" viewBox="0 0 12 12" aria-hidden="true">
        <polygon points="6,0 12,6 6,12 0,6" fill={theme.gold} />
      </svg>
    </div>
  );

  return (
    <div
      style={{
        width: '794px',
        height: '1122px',
        backgroundColor: theme.bg,
        padding: '44px 48px 40px 48px',
        position: 'relative',
        zIndex: 10,
      }}
    >
      {/* Brushed Gold Frame */}
      <div
        style={{
          position: 'absolute',
          inset: '16px',
          border: `1.5px solid ${theme.outerBorder}`,
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: '22px',
          border: `1px solid ${theme.innerBorder}`,
          pointerEvents: 'none',
        }}
      />

      {/* Luxury Header */}
      <header
        style={{
          textAlign: 'center',
          paddingBottom: '12px',
          borderBottom: `1px solid ${theme.outerBorder}`,
          marginBottom: '12px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '4px' }}>
          <ReligionEmblem religion={data.religion || 'hindu'} color={theme.gold} size={28} />
        </div>
        <div
          style={{
            fontSize: '17.5px',
            fontWeight: 700,
            color: theme.gold,
            fontFamily: langMeta.serifFontStack,
            lineHeight: 1.38,
          }}
        >
          {data.headerTitle.trim() || copy.headerTitlePlaceholder}
        </div>
        <div
          style={{
            marginTop: '3px',
            fontSize: '12px',
            fontWeight: 600,
            color: theme.labelText,
            letterSpacing: language === 'en' ? '0.12em' : 'normal',
          }}
        >
          {copy.a4MarriageSubtitle}
        </div>
      </header>

      <div style={{ display: 'flex', gap: '22px', alignItems: 'flex-start' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          {luxurySectionHeading(copy.personalSection)}
          {hasPersonal && (
            <CompactRows
              rows={personalRows}
              palette={{ labelColor: theme.labelText, valueColor: theme.valueText }}
              isRtl={isRtl}
              labelWidth="162px"
              rowPaddingY="4.2px"
              fontSize="13.2px"
            />
          )}
        </div>

        {data.photoDataUrl && (
          <div style={{ flexShrink: 0, marginTop: '14px' }}>
            <div
              style={{
                width: data.photoShape === 'circle' ? '176px' : '182px',
                height: data.photoShape === 'circle' ? '176px' : '244px',
                borderRadius: data.photoShape === 'circle' ? '9999px' : '8px',
                border: `2.5px solid ${theme.outerBorder}`,
                padding: '4px',
                backgroundColor: theme.photoBg,
                overflow: 'hidden',
              }}
            >
              <img
                src={data.photoDataUrl}
                alt={data.fullName || copy.photoAlt}
                width={182}
                height={data.photoShape === 'circle' ? 176 : 244}
                loading="eager"
                decoding="sync"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  borderRadius: data.photoShape === 'circle' ? '9999px' : '5px',
                  display: 'block',
                }}
              />
            </div>
          </div>
        )}
      </div>

      {hasEdu && (
        <div>
          {luxurySectionHeading(copy.a4EduWorkTitle)}
          <CompactRows
            rows={eduRows}
            palette={{ labelColor: theme.labelText, valueColor: theme.valueText }}
            isRtl={isRtl}
            labelWidth="162px"
            rowPaddingY="4.2px"
            fontSize="13.2px"
          />
        </div>
      )}

      {hasFamily && (
        <div>
          {luxurySectionHeading(copy.a4FamilyTitle)}
          <CompactRows
            rows={familyRows}
            palette={{ labelColor: theme.labelText, valueColor: theme.valueText }}
            isRtl={isRtl}
            labelWidth="162px"
            rowPaddingY="4.2px"
            fontSize="13.2px"
          />
        </div>
      )}

      {hasContact && (
        <div>
          {luxurySectionHeading(copy.a4ContactTitle)}
          <CompactRows
            rows={contactRows}
            palette={{ labelColor: theme.labelText, valueColor: theme.valueText }}
            isRtl={isRtl}
            labelWidth="162px"
            rowPaddingY="4.2px"
            fontSize="13.2px"
          />
        </div>
      )}
    </div>
  );
};

export const EditorialMarriageLayout: React.FC<EditorialMarriageLayoutProps> = ({
  templateId,
  data,
  language,
  midnightPrintFriendly = false,
}) => {
  switch (templateId) {
    case 'editorial-two-column-split':
      return <TwoColumnSplitLayout data={data} language={language} />;
    case 'editorial-minimalist':
      return <EditorialMinimalistLayout data={data} language={language} />;
    case 'editorial-soft-pastel-arch':
      return <SoftPastelArchLayout data={data} language={language} />;
    case 'editorial-clean-card-grid':
      return <CleanCardGridLayout data={data} language={language} />;
    case 'editorial-subtle-ivory-gold':
      return <SubtleIvoryGoldLayout data={data} language={language} />;
    case 'editorial-monochrome-sharp':
      return <MonochromeSharpLayout data={data} language={language} />;
    case 'editorial-terracotta-cream':
      return <TerracottaCreamLayout data={data} language={language} />;
    case 'editorial-midnight-luxury':
    default:
      return (
        <MidnightLuxuryLayout
          data={data}
          language={language}
          printFriendly={midnightPrintFriendly}
        />
      );
  }
};
