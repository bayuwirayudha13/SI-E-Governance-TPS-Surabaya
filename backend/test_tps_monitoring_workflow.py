import unittest
from datetime import datetime

from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from auth.dependencies import get_current_user_from_token
from core.database import Base, get_db
from core.security import (
    require_admin,
    require_petugas_tps,
    require_petugas_tps_writer,
    require_superadmin,
)
from models.petugas_tps_assignment import PetugasTPSAssignment
from models.tps import TPS
from models.tps_kelurahan import TPSKelurahan
from models.tps_monitoring_report import TPSMonitoringReport
from models.users import User
from models.warga import Warga
from models.wilayah import Kecamatan, Kelurahan
from routes.petugas_tps_routes import router as petugas_tps_router
from routes.tps_routes import router as tps_router
from routes.admin_routes import (
    get_current_superadmin,
    router as admin_router,
)
from services.jadwal_service import get_eligible_petugas, validate_petugas


class TpsMonitoringWorkflowTest(unittest.TestCase):
    def setUp(self):
        self.engine = create_engine(
            "sqlite://",
            connect_args={"check_same_thread": False},
            poolclass=StaticPool,
        )
        Base.metadata.create_all(bind=self.engine)
        self.SessionLocal = sessionmaker(bind=self.engine, expire_on_commit=False)
        self.db = self.SessionLocal()

        self.resident = Warga(
            nama="Warga Bubutan",
            email="warga-bubutan@example.test",
            password_hash="test",
            kecamatan="Bubutan",
            kelurahan="Tembok Dukuh",
        )
        self.petugas = User(
            username="petugas-tps",
            email="petugas-tps@example.test",
            hashed_password="test",
            nama_lengkap="Petugas TPS Test",
            role="petugas_tps",
            is_active=True,
            wilayah_kecamatan="Bubutan",
            wilayah_kelurahan="Tembok Dukuh",
        )
        self.driver = User(
            username="driver-pengangkut",
            email="driver-pengangkut@example.test",
            hashed_password="test",
            nama_lengkap="Driver Pengangkut Test",
            role="driver_pengangkut",
            is_active=True,
            wilayah_kecamatan="Bubutan",
            wilayah_kelurahan="Tembok Dukuh",
        )
        self.admin = User(
            username="admin",
            email="admin@example.test",
            hashed_password="test",
            nama_lengkap="Admin Test",
            role="admin",
            is_active=True,
        )
        self.superadmin = User(
            username="superadmin",
            email="superadmin@example.test",
            hashed_password="test",
            nama_lengkap="Superadmin Test",
            role="superadmin",
            is_active=True,
        )
        self.db.add_all([
            Kecamatan(nama="Bubutan"),
            Kecamatan(nama="Benowo"),
            Kelurahan(nama="Tembok Dukuh", kecamatan="Bubutan", wilayah_kota="Surabaya"),
            Kelurahan(nama="Romokalisari", kecamatan="Benowo", wilayah_kota="Surabaya"),
            self.resident,
            self.petugas,
            self.driver,
            self.admin,
            self.superadmin,
        ])
        self.db.flush()

        self.assigned_tps = TPS(
            nama="TPS Bubutan Assigned",
            lokasi="Tembok Dukuh",
            kecamatan="Bubutan",
            wilayah_kota="Surabaya",
            latitude=-7.25,
            longitude=112.73,
            daya_tampung_m3=10,
            status="Aktif",
        )
        self.unassigned_tps = TPS(
            nama="TPS Bubutan Unassigned",
            lokasi="Bubutan",
            kecamatan="Bubutan",
            wilayah_kota="Surabaya",
            latitude=-7.26,
            longitude=112.74,
            daya_tampung_m3=10,
            status="Aktif",
        )
        self.other_district_tps = TPS(
            nama="TPS Benowo",
            lokasi="Romokalisari",
            kecamatan="Benowo",
            wilayah_kota="Surabaya",
            latitude=-7.24,
            longitude=112.65,
            daya_tampung_m3=10,
            status="Aktif",
        )
        self.inactive_tps = TPS(
            nama="TPS Bubutan Inactive",
            lokasi="Bubutan",
            kecamatan="Bubutan",
            wilayah_kota="Surabaya",
            daya_tampung_m3=10,
            status="Tidak Aktif",
        )
        self.db.add_all([
            self.assigned_tps,
            self.unassigned_tps,
            self.other_district_tps,
            self.inactive_tps,
        ])
        self.db.flush()

        bubutan_kelurahan = self.db.query(Kelurahan).filter(
            Kelurahan.nama == "Tembok Dukuh"
        ).one()
        benowo_kelurahan = self.db.query(Kelurahan).filter(
            Kelurahan.nama == "Romokalisari"
        ).one()
        self.db.add_all([
            TPSKelurahan(tps_id=self.assigned_tps.id, kelurahan_id=bubutan_kelurahan.id),
            TPSKelurahan(tps_id=self.other_district_tps.id, kelurahan_id=benowo_kelurahan.id),
            PetugasTPSAssignment(user_id=self.petugas.id, tps_id=self.assigned_tps.id),
            TPSMonitoringReport(
                petugas_id=self.petugas.id,
                tps_id=self.assigned_tps.id,
                volume_aktual_m3=2,
                persentase_kapasitas=20,
                waktu_monitoring=datetime(2025, 1, 1, 8, 0),
                status_verifikasi="Disetujui",
                diverifikasi_oleh=self.admin.id,
                waktu_verifikasi=datetime(2025, 1, 1, 9, 0),
            ),
            TPSMonitoringReport(
                petugas_id=self.petugas.id,
                tps_id=self.assigned_tps.id,
                volume_aktual_m3=9,
                persentase_kapasitas=90,
                waktu_monitoring=datetime(2025, 1, 2, 8, 0),
                status_verifikasi="Menunggu Verifikasi",
            ),
            TPSMonitoringReport(
                petugas_id=self.petugas.id,
                tps_id=self.assigned_tps.id,
                volume_aktual_m3=8,
                persentase_kapasitas=80,
                waktu_monitoring=datetime(2025, 1, 3, 8, 0),
                status_verifikasi="Ditolak",
            ),
        ])
        self.db.commit()

        self.app = FastAPI()
        self.app.include_router(tps_router, prefix="/api")
        self.app.include_router(petugas_tps_router, prefix="/api")
        self.app.include_router(admin_router, prefix="/api")

        def override_db():
            session = self.SessionLocal()
            try:
                yield session
            finally:
                session.close()

        self.app.dependency_overrides[get_db] = override_db
        self.app.dependency_overrides[get_current_user_from_token] = lambda: {
            "id": self.resident.id,
            "role": "warga",
        }
        self.app.dependency_overrides[require_petugas_tps] = lambda: self.petugas
        self.app.dependency_overrides[require_petugas_tps_writer] = lambda: self.petugas
        self.app.dependency_overrides[require_admin] = lambda: self.admin
        self.app.dependency_overrides[require_superadmin] = lambda: self.superadmin
        self.app.dependency_overrides[get_current_superadmin] = lambda: self.superadmin
        self.client = TestClient(self.app)

    def tearDown(self):
        self.client.close()
        self.db.close()
        Base.metadata.drop_all(bind=self.engine)
        self.engine.dispose()

    def test_only_assigned_petugas_can_report_and_only_approved_data_is_public(self):
        before_approval = self.client.get("/api/tps/warga")
        self.assertEqual(before_approval.status_code, 200)
        before_data = before_approval.json()
        self.assertEqual(
            [tps["id"] for tps in before_data["tps"]],
            [self.assigned_tps.id, self.unassigned_tps.id],
        )
        assigned_before = next(
            tps for tps in before_data["tps"] if tps["id"] == self.assigned_tps.id
        )
        self.assertEqual(assigned_before["persentase_kapasitas"], 20)
        unassigned_before = next(
            tps for tps in before_data["tps"] if tps["id"] == self.unassigned_tps.id
        )
        self.assertIsNone(unassigned_before["persentase_kapasitas"])

        denied = self.client.post(
            "/api/petugas-tps/monitoring-report",
            data={
                "tps_id": str(self.unassigned_tps.id),
                "volume_aktual_m3": "5",
                "persentase_kapasitas": "50",
            },
        )
        self.assertEqual(denied.status_code, 403)

        submitted = self.client.post(
            "/api/petugas-tps/monitoring-report",
            data={
                "tps_id": str(self.assigned_tps.id),
                "volume_aktual_m3": "5",
                "persentase_kapasitas": "50",
                "waktu_monitoring": "2025-01-04T08:00",
            },
        )
        self.assertEqual(submitted.status_code, 201, submitted.text)
        report_id = submitted.json()["report_id"]

        while_pending = self.client.get("/api/tps/warga").json()
        approved_capacity = next(
            tps for tps in while_pending["tps"] if tps["id"] == self.assigned_tps.id
        )
        self.assertEqual(approved_capacity["persentase_kapasitas"], 20)

        approved = self.client.post(
            f"/api/petugas-tps/monitoring-reports/{report_id}/approve"
        )
        self.assertEqual(approved.status_code, 200, approved.text)
        self.assertEqual(approved.json()["status"], "Disetujui")

        after_approval = self.client.get("/api/tps/warga").json()
        current_capacity = next(
            tps for tps in after_approval["tps"] if tps["id"] == self.assigned_tps.id
        )
        self.assertEqual(current_capacity["persentase_kapasitas"], 50)
        self.assertEqual(current_capacity["persentase_tersisa"], 50)
        self.assertEqual(current_capacity["volume_aktual_m3"], 5)

        second_decision = self.client.post(
            f"/api/petugas-tps/monitoring-reports/{report_id}/approve"
        )
        self.assertEqual(second_decision.status_code, 409)

    def test_monitoring_percentage_must_match_capacity(self):
        response = self.client.post(
            "/api/petugas-tps/monitoring-report",
            data={
                "tps_id": str(self.assigned_tps.id),
                "volume_aktual_m3": "5",
                "persentase_kapasitas": "80",
                "waktu_monitoring": "2025-01-04T08:00",
            },
        )
        self.assertEqual(response.status_code, 422)

    def test_superadmin_assignment_rejects_tps_outside_officer_area(self):
        response = self.client.post(
            "/api/petugas-tps/assignments",
            json={
                "user_id": self.petugas.id,
                "tps_ids": [self.other_district_tps.id],
            },
        )
        self.assertEqual(response.status_code, 400)
        assignments = self.db.query(PetugasTPSAssignment).filter(
            PetugasTPSAssignment.user_id == self.petugas.id
        ).all()
        self.assertEqual([assignment.tps_id for assignment in assignments], [self.assigned_tps.id])

    def test_superadmin_can_assign_active_unmapped_tps_in_officer_district(self):
        response = self.client.post(
            "/api/petugas-tps/assignments",
            json={
                "user_id": self.petugas.id,
                "tps_ids": [self.unassigned_tps.id],
            },
        )
        self.assertEqual(response.status_code, 201, response.text)
        assignments = self.db.query(PetugasTPSAssignment).filter(
            PetugasTPSAssignment.user_id == self.petugas.id
        ).all()
        self.assertEqual(
            {assignment.tps_id for assignment in assignments},
            {self.assigned_tps.id, self.unassigned_tps.id},
        )

        inactive_response = self.client.post(
            "/api/petugas-tps/assignments",
            json={
                "user_id": self.petugas.id,
                "tps_ids": [self.inactive_tps.id],
            },
        )
        self.assertEqual(inactive_response.status_code, 400)

    def test_superadmin_user_creation_assigns_tps_atomically(self):
        response = self.client.post(
            "/api/admin/users",
            json={
                "username": "new-petugas-tps",
                "email": "new-petugas-tps@sipetasan.com",
                "password": "test-password",
                "nama_lengkap": "Petugas TPS Baru",
                "role": "petugas_tps",
                "wilayah_kecamatan": "Bubutan",
                "wilayah_kelurahan": "Tembok Dukuh",
                "tps_ids": [self.assigned_tps.id],
            },
        )
        self.assertEqual(response.status_code, 201, response.text)
        new_user_id = response.json()["id"]
        assignments = self.db.query(PetugasTPSAssignment).filter(
            PetugasTPSAssignment.user_id == new_user_id
        ).all()
        self.assertEqual([assignment.tps_id for assignment in assignments], [self.assigned_tps.id])

        rejected = self.client.post(
            "/api/admin/users",
            json={
                "username": "out-of-area",
                "email": "out-of-area@sipetasan.com",
                "password": "test-password",
                "nama_lengkap": "Petugas Salah Wilayah",
                "role": "petugas_tps",
                "wilayah_kecamatan": "Bubutan",
                "wilayah_kelurahan": "Tembok Dukuh",
                "tps_ids": [self.other_district_tps.id],
            },
        )
        self.assertEqual(rejected.status_code, 400)
        self.assertIsNone(
            self.db.query(User).filter(User.email == "out-of-area@sipetasan.com").first()
        )

    def test_driver_pengangkut_cannot_submit_monitoring_report(self):
        """require_petugas_tps_writer blocks driver_pengangkut with 403 (read-only enforcement)."""
        from fastapi import HTTPException

        # driver_pengangkut must be rejected
        with self.assertRaises(HTTPException) as ctx:
            require_petugas_tps_writer(current_user=self.driver)
        self.assertEqual(ctx.exception.status_code, 403)
        self.assertIn("akses baca", ctx.exception.detail.lower())

        # petugas_tps must be allowed through
        result = require_petugas_tps_writer(current_user=self.petugas)
        self.assertEqual(result.id, self.petugas.id)

    def test_driver_pengangkut_can_read_my_tps_across_kelurahan(self):
        """Driver Pengangkut can be assigned TPS across kelurahan in same kecamatan."""
        # Create another TPS in same kecamatan but different kelurahan
        other_kel_tps = TPS(
            nama="TPS Other Kelurahan",
            lokasi="Kelurahan Lain",
            kecamatan="Bubutan",
            wilayah_kota="Surabaya",
            latitude=-7.27,
            longitude=112.75,
            daya_tampung_m3=10,
            status="Aktif",
        )
        self.db.add(other_kel_tps)
        self.db.flush()

        # Assign both TPS to driver via superadmin endpoint
        self.app.dependency_overrides[require_superadmin] = lambda: self.superadmin
        response = self.client.post(
            "/api/petugas-tps/assignments",
            json={
                "user_id": self.driver.id,
                "tps_ids": [self.assigned_tps.id, other_kel_tps.id],
            },
        )
        self.assertEqual(response.status_code, 201, response.text)

        # Verify assignment
        assignments = self.db.query(PetugasTPSAssignment).filter(
            PetugasTPSAssignment.user_id == self.driver.id
        ).all()
        self.assertEqual({a.tps_id for a in assignments}, {self.assigned_tps.id, other_kel_tps.id})

    def test_driver_pengangkut_cannot_be_assigned_tps_outside_kecamatan(self):
        """Driver Pengangkut cannot be assigned TPS outside their kecamatan."""
        self.app.dependency_overrides[require_superadmin] = lambda: self.superadmin
        response = self.client.post(
            "/api/petugas-tps/assignments",
            json={
                "user_id": self.driver.id,
                "tps_ids": [self.other_district_tps.id],
            },
        )
        self.assertEqual(response.status_code, 400)
        self.assertIn("kecamatan", response.text.lower())

    def test_jadwal_driver_pengangkut_eligible_across_kelurahan(self):
        """get_eligible_petugas returns driver_pengangkut across kelurahan in same kecamatan."""
        eligible = get_eligible_petugas(self.db, "Bubutan", "Tembok Dukuh")
        driver_ids = [u.id for u in eligible if u.role == "driver_pengangkut"]
        self.assertIn(self.driver.id, driver_ids)

    def test_jadwal_validate_driver_pengangkut_cross_kelurahan_same_kecamatan(self):
        """validate_petugas allows driver_pengangkut across kelurahan in same kecamatan."""
        # Should not raise for different kelurahan but same kecamatan
        validated = validate_petugas(self.db, self.driver.id, "Bubutan", "Kelurahan Lain")
        self.assertEqual(validated.id, self.driver.id)

    def test_jadwal_validate_driver_pengangkut_rejects_different_kecamatan(self):
        """validate_petugas rejects driver_pengangkut with different kecamatan."""
        with self.assertRaises(Exception) as ctx:
            validate_petugas(self.db, self.driver.id, "Benowo", "Romokalisari")
        self.assertIn("Wilayah petugas", str(ctx.exception))


if __name__ == "__main__":
    unittest.main()
