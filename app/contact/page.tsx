"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { useT } from "@/src/lib/i18n";
import styles from "../ocean-pages.module.css";

const contactEmail = "toro.org.work@gmail.com";

export default function ContactPage() {
  const { t } = useT();
  const contact = t.contact;
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [form, setForm] = useState({ name: "", email: "", company: "", message: "" });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("sending");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (res.ok) {
        setStatus("success");
        setForm({ name: "", email: "", company: "", message: "" });
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  };

  return (
    <section className={styles.contact} aria-labelledby="contact-title">
      <div className={styles.harbor} aria-hidden="true">
        <div className={styles.harborSky} />
        <div className={styles.harborWater} />
        <div className={styles.harborBoat} />
        <div className={styles.harborWake} />
      </div>
      <div className={`${styles.wrap} ${styles.contactLayout}`}>
        <header className={styles.contactHeader}>
          <p className={`${styles.eyebrow} font-mono-data`}>{contact.kicker}</p>
          <h1 id="contact-title" className={`font-display ${styles.title}`}>
            {contact.titleA} <span>{contact.titleEm}</span>
          </h1>
          <p className={styles.intro}>{contact.body}</p>
          <a href={`mailto:${contactEmail}`} className={styles.textLink}>
            {contactEmail} <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </header>

        {status === "success" ? (
          <div className={`${styles.glass} ${styles.contactForm}`} role="status">
            <h2 className="font-display">{contact.success.title}</h2>
            <p>{contact.success.body}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className={`${styles.glass} ${styles.contactForm}`}>
            <div className={styles.fieldRow}>
              <div className={styles.field}>
                <label htmlFor="contact-name">{contact.labels.name}</label>
                <input
                  id="contact-name"
                  autoComplete="name"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className={styles.field}>
                <label htmlFor="contact-email">{contact.labels.email}</label>
                <input
                  id="contact-email"
                  autoComplete="email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
            </div>

            <div className={styles.field}>
              <label htmlFor="contact-company">{contact.form.company}</label>
              <input
                id="contact-company"
                autoComplete="organization"
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="contact-message">{contact.labels.message}</label>
              <textarea
                id="contact-message"
                required
                rows={5}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
              />
            </div>

            {status === "error" && (
              <p className={styles.error} role="alert">{contact.error.body}</p>
            )}

            <button type="submit" disabled={status === "sending"} className={styles.action}>
              {status === "sending" ? contact.form.sending : contact.form.submit}
              <ArrowUpRight size={16} aria-hidden="true" />
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
