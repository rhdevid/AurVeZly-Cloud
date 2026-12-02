import type { Metadata } from 'next';
import LegalPage, { type LegalContent } from '@/components/LegalPage';

export const metadata: Metadata = {
  title: 'Refund Policy',
  description:
    'Refund terms for AurVeZly Cloud digital services: eligibility, exclusions, and processing time.',
};

/** English copy of the Refund Policy. */
const content: LegalContent = {
  title: 'Kebijakan Pengembalian Dana',
  summary: 'Syarat, pengecualian, dan estimasi waktu proses pengembalian dana untuk layanan digital AurVeZly Cloud.',
  sections: [
    {
      id: 'summary',
      title: '1. Ringkasan Kebijakan',
      body: (
        <>
          <p>
            AurVeZly Cloud menyediakan produk digital yang langsung dapat dipakai setelah pembayaran terkonfirmasi.
            Karena sifatnya, pengembalian dana tidak berlaku otomatis untuk setiap pembelian, melainkan mengikuti
            syarat dan pengecualian pada halaman ini.
          </p>
          <p>
            Kami berkomitmen menyelesaikan setiap pengajuan secara adil. Apabila layanan gagal aktif karena gangguan
            pada sistem kami, pengguna berhak mengajukan pengembalian dana penuh.
          </p>
        </>
      ),
    },
    {
      id: 'eligibility',
      title: '2. Syarat Pengajuan Refund',
      body: (
        <>
          <p>Pengajuan pengembalian dana dapat diproses apabila memenuhi seluruh kondisi berikut:</p>
          <ul>
            <li>
              Layanan <strong>gagal aktif</strong> akibat gangguan sistem internal kami dalam <strong>24 jam</strong>{' '}
              pertama sejak pembayaran terkonfirmasi.
            </li>
            <li>Pengajuan dikirim maksimal <strong>3×24 jam</strong> sejak pembayaran dilakukan.</li>
            <li>Layanan belum digunakan secara produktif dan tidak ada pelanggaran Syarat &amp; Ketentuan.</li>
            <li>Pengguna menyertakan bukti pembayaran yang valid (ID transaksi atau invoice).</li>
            <li>Pengajuan berasal dari pemilik akun yang sah, dikirim melalui email resmi terdaftar.</li>
          </ul>
          <p>
            Apabila layanan sudah aktif dan berjalan normal, pengajuan refund dapat dipertimbangkan secara kasuistis
            dengan potongan biaya administrasi dan biaya pemakaian yang telah berjalan.
          </p>
        </>
      ),
    },
    {
      id: 'exclusions',
      title: '3. Layanan yang Tidak Dapat Di-refund',
      body: (
        <>
          <p>Pengembalian dana <strong>tidak</strong> diberikan untuk kondisi berikut:</p>
          <ul>
            <li>
              <strong>Pemakaian sumber daya:</strong> pembayaran yang sudah terpakai untuk pemakaian resource server,
              bandwidth, atau token AI yang telah dikonsumsi.
            </li>
            <li>
              <strong>Pelanggaran ketentuan:</strong> akun yang ditangguhkan atau dihentikan karena melanggar Syarat
              &amp; Ketentuan, termasuk aktivitas ilegal dan penyalahgunaan API.
            </li>
            <li>
              <strong>Kesalahan pengguna:</strong> salah memilih paket, salah sistem operasi, atau konfigurasi yang
              tidak sesuai kebutuhan, setelah layanan aktif.
            </li>
            <li>
              <strong>Ketidakcocokan perangkat lunak:</strong> aplikasi pihak ketiga yang tidak kompatibel dengan
              layanan yang telah aktif.
            </li>
            <li>
              <strong>Perpanjangan dan upgrade:</strong> pembayaran perpanjangan atau peningkatan paket yang sudah
              diproses, kecuali terjadi kegagalan sistem.
            </li>
            <li>
              <strong>Domain dan lisensi pihak ketiga:</strong> biaya yang sudah dibayarkan kepada registrar atau
              vendor eksternal dan tidak dapat ditarik kembali.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: 'how-to-request',
      title: '4. Cara Mengajukan Refund',
      body: (
        <>
          <p>
            Kirim email ke <a href="mailto:rhdevofficial29@gmail.com">rhdevofficial29@gmail.com</a> dengan subjek{' '}
            <strong>&ldquo;Pengajuan Refund — [ID Invoice]&rdquo;</strong> dan sertakan informasi berikut:
          </p>
          <ul>
            <li>Nama lengkap dan email yang terdaftar pada akun.</li>
            <li>ID invoice atau ID transaksi payment gateway.</li>
            <li>Tanggal dan nominal pembayaran.</li>
            <li>Nama layanan atau paket yang dibeli.</li>
            <li>Penjelasan singkat alasan pengajuan, disertai tangkapan layar bila relevan.</li>
          </ul>
          <p>
            Pengajuan yang tidak lengkap akan kami kembalikan untuk dilengkapi. Kami akan mengirim konfirmasi
            penerimaan pengajuan dalam 1×24 jam pada hari kerja.
          </p>
        </>
      ),
    },
    {
      id: 'processing-time',
      title: '5. Estimasi Waktu Proses',
      body: (
        <>
          <p>
            Setelah pengajuan disetujui, dana dikembalikan dalam <strong>3–7 hari kerja</strong> ke rekening bank atau
            e-wallet asal yang digunakan saat pembayaran.
          </p>
          <ul>
            <li>Waktu proses dapat lebih lama apabila terdapat verifikasi tambahan dari payment gateway.</li>
            <li>Pengembalian hanya dapat dikirim ke sumber pembayaran yang sama dengan transaksi asal.</li>
            <li>
              Biaya transfer atau biaya administrasi pihak ketiga (jika ada) dapat mengurangi nominal pengembalian.
            </li>
            <li>Status pengajuan diinformasikan melalui email pada setiap tahap.</li>
          </ul>
        </>
      ),
    },
    {
      id: 'disputes',
      title: '6. Sengketa Pembayaran',
      body: (
        <p>
          Kami mengimbau pengguna menghubungi kami terlebih dahulu sebelum mengajukan sengketa (chargeback) kepada
          penyedia pembayaran. Sebagian besar permasalahan dapat diselesaikan lebih cepat melalui jalur dukungan
          resmi. Pengajuan chargeback tanpa komunikasi sebelumnya dapat mengakibatkan penangguhan akun selama proses
          verifikasi.
        </p>
      ),
    },
    {
      id: 'changes',
      title: '7. Perubahan Kebijakan',
      body: (
        <p>
          Kebijakan ini dapat diperbarui sewaktu-waktu. Versi yang berlaku adalah versi terbaru yang dipublikasikan
          pada halaman ini. Perubahan tidak berlaku surut terhadap pengajuan yang telah disetujui sebelumnya.
        </p>
      ),
    },
  ],
};

export default function RefundPolicyPage() {
  return <LegalPage content={content} updated="November 2026" />;
}
