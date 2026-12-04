"use client";

import { contact } from "@/lib/content";
import { useState, type FormEvent } from "react";

type Send = "idle" | "sending" | "sent" | "error";

export function Contact() {
  const [send, setSend] = useState<Send>("idle");
  const [notSure, setNotSure] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const [errors, setErrors] = useState<{ first?: string; email?: string; message?: string }>({});

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const first = String(data.get("first_name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const message = String(data.get("message") || "").trim();
    const next: typeof errors = {};
    if (!first) next.first = "Add your first name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = "Add a valid email.";
    if (message.length < 8) next.message = "Tell us a little more.";
    setErrors(next);
    if (Object.keys(next).length) {
      setSend("error");
      window.setTimeout(() => setSend("idle"), 600);
      return;
    }
    setSend("sending");
    window.setTimeout(() => setSend("sent"), 900);
    window.setTimeout(() => setSend("idle"), 3200);
  };

  const toggle = (value: string, checked: boolean) => {
    if (value === "not-sure") {
      setNotSure(checked);
      if (checked) setPicked([]);
      return;
    }
    setNotSure(false);
    setPicked((cur) => checked ? [...cur, value] : cur.filter((v) => v !== value));
  };

  return (
    <section className="section" id="contact" data-surface="light" aria-labelledby="contact-title">
      <div className="shell contact">
        <div className="contact__head">
          <span className="eyebrow">{contact.eyebrow}</span>
          <h2 className="t-display lines" id="contact-title" data-reveal>
            <span><span>{contact.title}</span></span>
            <span><span className="soft">{contact.soft}</span></span>
          </h2>
          <p className="section__aside">{contact.aside}</p>
          <div className="avatars" role="img" aria-label="Tranzio">
            <span className="avatar avatar--initials">Tr</span>
          </div>
          <ul className="contact__facts">
            {contact.facts.map((fact, i) => (
              <li className={i === 0 ? "status" : undefined} key={fact}>{fact}</li>
            ))}
          </ul>
        </div>
        <div className="contact__form" data-reveal>
          <form className="cform" id="contact-form" noValidate onSubmit={onSubmit}>
            <div className="cform__row">
              <Field id="cf-first" name="first_name" label="First name" placeholder="First name" error={errors.first} autoComplete="given-name" />
              <Field id="cf-last" name="last_name" label="Last name" placeholder="Last name" autoComplete="family-name" />
            </div>
            <div className="cform__row">
              <Field id="cf-email" name="email" label="Work email" placeholder="you@company.com" type="email" error={errors.email} autoComplete="email" />
              <Field id="cf-company" name="company" label="Company name" placeholder="Company name" autoComplete="organization" />
            </div>
            <div className="cfield">
              <label className="cfield__label" htmlFor="cf-size">Project size</label>
              <span className="cfield__select">
                <select id="cf-size" name="project_size" defaultValue="">
                  <option value="">Choose a project size</option>
                  <option value="small">Small project (from $2,400)</option>
                  <option value="larger">Larger project (from $8,000)</option>
                  <option value="unknown">Not sure yet</option>
                </select>
              </span>
            </div>
            <Field id="cf-message" name="message" label="Message" placeholder="Tell us a bit about your project…" error={errors.message} area />
            <fieldset className="cservice">
              <legend className="cservice__legend">What do you need? <span className="cservice__hint">(select all that apply)</span></legend>
              <div className="cservice__grid">
                {contact.services.map((service) => {
                  const checked = service.value === "not-sure" ? notSure : picked.includes(service.value);
                  const disabled = service.value !== "not-sure" && notSure;
                  return (
                    <label className="cservice__card" key={service.value}>
                      <input
                        type="checkbox"
                        name="service"
                        value={service.value}
                        checked={checked}
                        disabled={disabled}
                        onChange={(e) => toggle(service.value, e.target.checked)}
                      />
                      <span className="cservice__name">{service.name}</span>
                      <span className="cservice__desc">{service.desc}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
            <div className="cform__foot">
              <button type="submit" className={`btn cform__submit${send === "idle" ? "" : ` is-${send}`}`} data-variant="primary" disabled={send === "sending"}>
                <span className="btn__copy cform__labels">
                  <span className="btn__label cform__submit-label">Send message</span>
                  <span className="btn__label cform__state cform__state--sending" aria-hidden="true">Sending<i>.</i><i>.</i><i>.</i></span>
                  <span className="btn__label cform__state cform__state--sent" aria-hidden="true">Message sent</span>
                </span>
                <span className="btn__reveal" aria-hidden="true"><span className="btn__copy"><span className="btn__label">Send message</span></span></span>
                <span className="btn__arrow" aria-hidden="true">
                  <svg className="cform__icon cform__icon--arrow" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
                  <svg className="cform__icon cform__icon--spin" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeOpacity=".2" strokeWidth="2.2" /><path d="M12 3.5a8.5 8.5 0 0 1 8.5 8.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
                  <svg className="cform__icon cform__icon--check" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M3.5 8.4l2.9 2.9 6.1-6.6" /></svg>
                </span>
              </button>
              <p className={`cform__status${send === "sent" ? " is-success" : ""}`} role="status" aria-live="polite">
                {send === "sent" ? "Thanks. We’ll reply the same day." : ""}
              </p>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}

function Field({
  id, name, label, placeholder, error, type = "text", area, autoComplete,
}: {
  id: string;
  name: string;
  label: string;
  placeholder: string;
  error?: string;
  type?: string;
  area?: boolean;
  autoComplete?: string;
}) {
  return (
    <div className={`cfield${error ? " is-invalid" : ""}`}>
      <label className="cfield__label" htmlFor={id}>{label}</label>
      {area ? (
        <textarea id={id} name={name} rows={4} placeholder={placeholder} required aria-describedby={`${id}-error`} />
      ) : (
        <input id={id} name={name} type={type} placeholder={placeholder} autoComplete={autoComplete} aria-describedby={error ? `${id}-error` : undefined} />
      )}
      <p className="cfield__error" id={`${id}-error`}>{error}</p>
    </div>
  );
}
