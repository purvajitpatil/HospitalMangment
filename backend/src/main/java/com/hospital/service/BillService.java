package com.hospital.service;

import com.hospital.dto.BillDto;
import com.hospital.model.Appointment;
import com.hospital.model.Bill;
import com.hospital.model.Patient;
import com.hospital.repository.AppointmentRepository;
import com.hospital.repository.BillRepository;
import com.hospital.repository.PatientRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class BillService {

    @Autowired
    private BillRepository billRepository;

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    public BillDto createBill(BillDto dto) {
        Bill bill = dtoToEntity(dto);
        Bill saved = billRepository.save(bill);
        return entityToDto(saved);
    }

    public List<BillDto> getAllBills() {
        return billRepository.findAll().stream().map(this::entityToDto).collect(Collectors.toList());
    }

    public BillDto getBill(Long id) {
        Bill bill = billRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Bill not found with id: " + id));
        return entityToDto(bill);
    }

    public BillDto updateBill(Long id, BillDto dto) {
        Bill bill = billRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Bill not found with id: " + id));

        bill.setBillNumber(dto.getBillNumber());
        bill.setConsultationFee(dto.getConsultationFee());
        bill.setTestFee(dto.getTestFee());
        bill.setMedicationFee(dto.getMedicationFee());
        bill.setTotalAmount(dto.getTotalAmount());
        bill.setPaymentStatus(dto.getPaymentStatus());
        bill.setDescription(dto.getDescription());
        bill.setBillDate(dto.getBillDate());
        bill.setDueDate(dto.getDueDate());

        if (dto.getPatientId() != null) {
            Patient patient = patientRepository.findById(dto.getPatientId())
                    .orElseThrow(() -> new RuntimeException("Patient not found"));
            bill.setPatient(patient);
        }
        if (dto.getAppointmentId() != null) {
            Appointment appointment = appointmentRepository.findById(dto.getAppointmentId())
                    .orElseThrow(() -> new RuntimeException("Appointment not found"));
            bill.setAppointment(appointment);
        }

        Bill updated = billRepository.save(bill);
        return entityToDto(updated);
    }

    public void deleteBill(Long id) {
        Bill bill = billRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Bill not found with id: " + id));
        billRepository.delete(bill);
    }

    private Bill dtoToEntity(BillDto dto) {
        Bill bill = new Bill();
        bill.setId(dto.getId());
        bill.setBillNumber(dto.getBillNumber());
        bill.setConsultationFee(dto.getConsultationFee());
        bill.setTestFee(dto.getTestFee());
        bill.setMedicationFee(dto.getMedicationFee());
        bill.setTotalAmount(dto.getTotalAmount());
        bill.setPaymentStatus(dto.getPaymentStatus());
        bill.setDescription(dto.getDescription());
        bill.setBillDate(dto.getBillDate());
        bill.setDueDate(dto.getDueDate());

        if (dto.getPatientId() != null) {
            Patient patient = patientRepository.findById(dto.getPatientId())
                    .orElseThrow(() -> new RuntimeException("Patient not found"));
            bill.setPatient(patient);
        }
        if (dto.getAppointmentId() != null) {
            Appointment appointment = appointmentRepository.findById(dto.getAppointmentId())
                    .orElseThrow(() -> new RuntimeException("Appointment not found"));
            bill.setAppointment(appointment);
        }
        return bill;
    }

    private BillDto entityToDto(Bill bill) {
        BillDto dto = new BillDto();
        dto.setId(bill.getId());
        dto.setBillNumber(bill.getBillNumber());
        dto.setConsultationFee(bill.getConsultationFee());
        dto.setTestFee(bill.getTestFee());
        dto.setMedicationFee(bill.getMedicationFee());
        dto.setTotalAmount(bill.getTotalAmount());
        dto.setPaymentStatus(bill.getPaymentStatus());
        dto.setDescription(bill.getDescription());
        dto.setBillDate(bill.getBillDate());
        dto.setDueDate(bill.getDueDate());
        if (bill.getPatient() != null) {
            dto.setPatientId(bill.getPatient().getId());
            dto.setPatientName(bill.getPatient().getUser().getFirstName() + " " + bill.getPatient().getUser().getLastName());
        }
        if (bill.getAppointment() != null) {
            dto.setAppointmentId(bill.getAppointment().getId());
        }
        return dto;
    }
}


