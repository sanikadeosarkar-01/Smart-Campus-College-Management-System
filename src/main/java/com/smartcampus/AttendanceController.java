
package com.smartcampus;

import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/attendance")
@CrossOrigin(origins = "http://localhost:5173")
public class AttendanceController {

    private final AttendanceRepository attendanceRepository;

    public AttendanceController(AttendanceRepository attendanceRepository) {
        this.attendanceRepository = attendanceRepository;
    }

    @GetMapping
    public List<Attendance> getAllAttendance() {
        return attendanceRepository.findAll();
    }


    @PostMapping
    public Attendance addAttendance(@RequestBody Attendance attendance) {

        var existing = attendanceRepository.findByStudentIdAndAttendanceDate(
                attendance.getStudentId(),
                attendance.getAttendanceDate()
        );

        if (existing.isPresent()) {
            throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.CONFLICT,
                    "Attendance already marked for this student on this date"
            );
        }

        return attendanceRepository.save(attendance);
    }


    @DeleteMapping("/{id}")
    public void deleteAttendance(@PathVariable Long id) {
        attendanceRepository.deleteById(id);
    }


}
