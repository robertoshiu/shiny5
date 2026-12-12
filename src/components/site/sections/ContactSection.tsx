import { Card } from "@/components/ui/Card";
import { DIRECT_CONTACT, FLOW, slideDetail } from "@/content/details/contact";
import { CONTACT_EMAIL } from "@/content/site";
import { T } from "@/lib/lang";
import { CopyEmailButton } from "../contact/CopyEmailButton";
import { InquiryList } from "../contact/InquiryList";
import { SectionShell } from "../SectionShell";

const [flowHeading, inquiryHeading, directHeading] = slideDetail.sections.map((s) => s.heading);
const H3 = "text-h3-m md:text-h3 text-text";

export function ContactSection() {
  return (
    <SectionShell id="contact">
      <div className="flex flex-col gap-12 md:gap-16">
        <div>
          <h3 className={H3}><T s={flowHeading} /></h3>
          <ol className="mt-6 grid gap-6 md:grid-cols-4">
            {FLOW.map((f) => (
              <li key={f.term.zh}>
                <h4 className={H3}><T s={f.term} /></h4>
                <p className="mt-2 text-small text-text-2"><T s={f.desc} /></p>
              </li>
            ))}
          </ol>
        </div>
        <div>
          <h3 className={H3}><T s={inquiryHeading} /></h3>
          <div className="mt-6"><InquiryList /></div>
        </div>
        <div>
          <h3 className={H3}><T s={directHeading} /></h3>
          <Card className="mt-6 flex flex-col gap-6">
            <dl className="grid gap-4 md:grid-cols-2">
              {DIRECT_CONTACT.map((c, i) => (
                <div key={c.label.zh}>
                  <dt className="text-caption text-text-3"><T s={c.label} /></dt>
                  <dd className="mt-1 text-small text-text">
                    {i === 0 ? <a href={`mailto:${CONTACT_EMAIL}`} className="text-gold underline-offset-4 hover:underline">{CONTACT_EMAIL}</a> : <T s={c.detail} />}
                  </dd>
                </div>
              ))}
            </dl>
            <div><CopyEmailButton /></div>
          </Card>
        </div>
      </div>
    </SectionShell>
  );
}
