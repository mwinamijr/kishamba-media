import ContactForm from "@/components/ContactForm";

export const metadata = { title: "Wasiliana Nasi" };

export default function ContactPage() {
  return (
    <div className="mx-auto grid max-w-4xl gap-10 md:grid-cols-3">
      <div className="md:col-span-2">
        <h1 className="font-serif text-3xl font-bold text-ink">Wasiliana Nasi</h1>
        <p className="mt-3 text-secondary-500">
          Una taarifa ya tukio, maoni, au marekebisho ya kupendekeza? Tuandikie hapa — chumba chetu cha habari kinasoma
          kila ujumbe.
        </p>
        <div className="mt-6">
          <ContactForm />
        </div>
      </div>
      <aside className="flex flex-col gap-4 text-sm text-secondary-500">
        <div>
          <h2 className="font-semibold text-ink">Chumba cha Habari</h2>
          <a href="mailto:habari@kishambamedia.co.tz" className="text-primary-600 hover:underline">
            habari@kishambamedia.co.tz
          </a>
        </div>
        <div>
          <h2 className="font-semibold text-ink">Matangazo</h2>
          <a href="mailto:matangazo@kishambamedia.co.tz" className="text-primary-600 hover:underline">
            matangazo@kishambamedia.co.tz
          </a>
        </div>
        <div>
          <h2 className="font-semibold text-ink">Ofisi</h2>
          <p>Kinondoni Mwananyamala, Dar es Salaam</p>
        </div>
      </aside>
    </div>
  );
}
