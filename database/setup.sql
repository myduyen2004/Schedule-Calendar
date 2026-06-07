-- Script khởi tạo Cơ sở dữ liệu cho Ứng dụng Quản lý Công việc (ReactJS + Spring Boot)
-- Hệ quản trị cơ sở dữ liệu: Microsoft SQL Server

-- 1. Tạo Database tên là TaskDb
CREATE DATABASE TaskDb;
GO

-- Sử dụng database vừa tạo
USE TaskDb;
GO

-- 2. Tạo bảng tasks để lưu trữ thông tin công việc
CREATE TABLE tasks (
    id BIGINT IDENTITY(1,1) PRIMARY KEY, -- ID tự tăng
    title NVARCHAR(255) NOT NULL,        -- Tiêu đề công việc
    description NVARCHAR(MAX),           -- Mô tả công việc
    completed BIT DEFAULT 0,             -- Trạng thái hoàn thành (0: chưa, 1: rồi)
    created_at DATETIME DEFAULT GETDATE() -- Thời gian tạo công việc
);
GO

-- 3. Chèn một số dữ liệu mẫu (optional)
INSERT INTO tasks (title, description, completed) VALUES 
(N'Học ReactJS cơ bản', N'Xem và thực hành các khái niệm JSX, Component, Props, State', 1),
(N'Kết nối Backend Spring Boot', N'Viết RESTful API kết nối cơ sở dữ liệu SQL Server', 0),
(N'Xây dựng giao diện Dashboard', N'Hoàn thiện giao diện ứng dụng quản lý công việc đẹp mắt', 0);
GO
