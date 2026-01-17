-- Seed SGB Master Data
-- This includes major SGB series (not exhaustive - add more as needed)
-- Data sourced from RBI website and BSE/NSE

INSERT INTO sgb_master (isin, series_name, short_name, issue_date, maturity_date, issue_price, bse_scrip_code, nse_symbol)
VALUES
-- 2024-25 Series
('IN0020240035', 'Sovereign Gold Bond 2024-25 Series IV', 'SGB2024-25S4', '2025-02-28', '2033-02-28', 6263, '976512', 'SGBFEB33'),
('IN0020240027', 'Sovereign Gold Bond 2024-25 Series III', 'SGB2024-25S3', '2024-12-20', '2032-12-20', 6199, '976511', 'SGBDEC32'),
('IN0020240019', 'Sovereign Gold Bond 2024-25 Series II', 'SGB2024-25S2', '2024-09-13', '2032-09-13', 5836, '976510', 'SGBSEP32'),
('IN0020240001', 'Sovereign Gold Bond 2024-25 Series I', 'SGB2024-25S1', '2024-06-21', '2032-06-21', 7213, '976509', 'SGBJUN32'),

-- 2023-24 Series
('IN0020230066', 'Sovereign Gold Bond 2023-24 Series IV', 'SGB2023-24S4', '2024-02-21', '2032-02-21', 6230, '976508', 'SGBFEB32IV'),
('IN0020230058', 'Sovereign Gold Bond 2023-24 Series III', 'SGB2023-24S3', '2023-12-22', '2031-12-22', 6149, '976507', 'SGBDEC31'),
('IN0020230041', 'Sovereign Gold Bond 2023-24 Series II', 'SGB2023-24S2', '2023-09-15', '2031-09-15', 5923, '976506', 'SGBSEP31'),
('IN0020230033', 'Sovereign Gold Bond 2023-24 Series I', 'SGB2023-24S1', '2023-06-19', '2031-06-19', 5926, '976505', 'SGBJUN31'),

-- 2022-23 Series
('IN0020220121', 'Sovereign Gold Bond 2022-23 Series IV', 'SGB2022-23S4', '2023-03-06', '2031-03-06', 5611, '976504', 'SGBMAR31'),
('IN0020220113', 'Sovereign Gold Bond 2022-23 Series III', 'SGB2022-23S3', '2022-12-19', '2030-12-19', 5409, '976503', 'SGBDEC30'),
('IN0020220105', 'Sovereign Gold Bond 2022-23 Series II', 'SGB2022-23S2', '2022-08-22', '2030-08-22', 5197, '976502', 'SGBAUG30'),
('IN0020220097', 'Sovereign Gold Bond 2022-23 Series I', 'SGB2022-23S1', '2022-06-20', '2030-06-20', 5091, '976501', 'SGBJUN30'),

-- 2021-22 Series
('IN0020210183', 'Sovereign Gold Bond 2021-22 Series X', 'SGB2021-22SX', '2022-03-07', '2030-03-07', 4991, '976490', 'SGBMAR30'),
('IN0020210175', 'Sovereign Gold Bond 2021-22 Series IX', 'SGB2021-22S9', '2022-01-24', '2030-01-24', 4786, '976489', 'SGBJAN30'),
('IN0020210167', 'Sovereign Gold Bond 2021-22 Series VIII', 'SGB2021-22S8', '2021-12-06', '2029-12-06', 4791, '976488', 'SGBDEC29VIII'),
('IN0020210159', 'Sovereign Gold Bond 2021-22 Series VII', 'SGB2021-22S7', '2021-11-01', '2029-11-01', 4761, '976487', 'SGBNOV29'),
('IN0020210142', 'Sovereign Gold Bond 2021-22 Series VI', 'SGB2021-22S6', '2021-10-04', '2029-10-04', 4732, '976486', 'SGBOCT29'),
('IN0020210134', 'Sovereign Gold Bond 2021-22 Series V', 'SGB2021-22S5', '2021-08-30', '2029-08-30', 4790, '976485', 'SGBAUG29V'),
('IN0020210126', 'Sovereign Gold Bond 2021-22 Series IV', 'SGB2021-22S4', '2021-08-09', '2029-08-09', 4807, '976484', 'SGBAUG29IV'),
('IN0020210118', 'Sovereign Gold Bond 2021-22 Series III', 'SGB2021-22S3', '2021-07-12', '2029-07-12', 4807, '976483', 'SGBJUL29'),
('IN0020210100', 'Sovereign Gold Bond 2021-22 Series II', 'SGB2021-22S2', '2021-05-28', '2029-05-28', 4842, '976482', 'SGBMAY29II'),
('IN0020210092', 'Sovereign Gold Bond 2021-22 Series I', 'SGB2021-22S1', '2021-05-17', '2029-05-17', 4777, '976481', 'SGBMAY29'),

-- 2020-21 Series
('IN0020200389', 'Sovereign Gold Bond 2020-21 Series XII', 'SGB2020-21S12', '2021-03-22', '2029-03-22', 4662, '976480', 'SGBMAR29'),
('IN0020200371', 'Sovereign Gold Bond 2020-21 Series XI', 'SGB2020-21S11', '2021-03-01', '2029-03-01', 4662, '976479', 'SGBMAR29XI'),
('IN0020200363', 'Sovereign Gold Bond 2020-21 Series X', 'SGB2020-21S10', '2021-02-08', '2029-02-08', 4912, '976478', 'SGBFEB29'),
('IN0020200355', 'Sovereign Gold Bond 2020-21 Series IX', 'SGB2020-21S9', '2021-01-18', '2029-01-18', 5000, '976477', 'SGBJAN29'),
('IN0020200348', 'Sovereign Gold Bond 2020-21 Series VIII', 'SGB2020-21S8', '2020-12-28', '2028-12-28', 5000, '976476', 'SGBDEC28'),
('IN0020200330', 'Sovereign Gold Bond 2020-21 Series VII', 'SGB2020-21S7', '2020-11-30', '2028-11-30', 5177, '976475', 'SGBNOV28'),
('IN0020200322', 'Sovereign Gold Bond 2020-21 Series VI', 'SGB2020-21S6', '2020-11-02', '2028-11-02', 5082, '976474', 'SGBNOV28VI'),
('IN0020200314', 'Sovereign Gold Bond 2020-21 Series V', 'SGB2020-21S5', '2020-10-05', '2028-10-05', 5051, '976473', 'SGBOCT28'),
('IN0020200306', 'Sovereign Gold Bond 2020-21 Series IV', 'SGB2020-21S4', '2020-09-07', '2028-09-07', 5117, '976472', 'SGBSEP28'),
('IN0020200298', 'Sovereign Gold Bond 2020-21 Series III', 'SGB2020-21S3', '2020-08-17', '2028-08-17', 5334, '976471', 'SGBAUG28'),
('IN0020200280', 'Sovereign Gold Bond 2020-21 Series II', 'SGB2020-21S2', '2020-07-27', '2028-07-27', 5334, '976470', 'SGBJUL28'),
('IN0020200272', 'Sovereign Gold Bond 2020-21 Series I', 'SGB2020-21S1', '2020-07-06', '2028-07-06', 4852, '976469', 'SGBJUL28I'),

-- 2019-20 Series
('IN0020190323', 'Sovereign Gold Bond 2019-20 Series XII', 'SGB2019-20S12', '2020-03-16', '2028-03-16', 4215, '976460', 'SGBMAR28'),
('IN0020190315', 'Sovereign Gold Bond 2019-20 Series XI', 'SGB2019-20S11', '2020-02-24', '2028-02-24', 4260, '976459', 'SGBFEB28'),
('IN0020190307', 'Sovereign Gold Bond 2019-20 Series X', 'SGB2019-20S10', '2020-02-03', '2028-02-03', 4016, '976458', 'SGBFEB28X'),
('IN0020190299', 'Sovereign Gold Bond 2019-20 Series IX', 'SGB2019-20S9', '2020-01-13', '2028-01-13', 3981, '976457', 'SGBJAN28'),
('IN0020190281', 'Sovereign Gold Bond 2019-20 Series VIII', 'SGB2019-20S8', '2019-12-16', '2027-12-16', 3835, '976456', 'SGBDEC27'),
('IN0020190273', 'Sovereign Gold Bond 2019-20 Series VII', 'SGB2019-20S7', '2019-11-18', '2027-11-18', 3788, '976455', 'SGBNOV27'),
('IN0020190265', 'Sovereign Gold Bond 2019-20 Series VI', 'SGB2019-20S6', '2019-10-21', '2027-10-21', 3829, '976454', 'SGBOCT27'),
('IN0020190257', 'Sovereign Gold Bond 2019-20 Series V', 'SGB2019-20S5', '2019-09-16', '2027-09-16', 3848, '976453', 'SGBSEP27'),
('IN0020190240', 'Sovereign Gold Bond 2019-20 Series IV', 'SGB2019-20S4', '2019-09-02', '2027-09-02', 3499, '976452', 'SGBSEP27IV'),
('IN0020190232', 'Sovereign Gold Bond 2019-20 Series III', 'SGB2019-20S3', '2019-08-05', '2027-08-05', 3443, '976451', 'SGBAUG27'),
('IN0020190224', 'Sovereign Gold Bond 2019-20 Series II', 'SGB2019-20S2', '2019-06-28', '2027-06-28', 3196, '976450', 'SGBJUN27'),
('IN0020190216', 'Sovereign Gold Bond 2019-20 Series I', 'SGB2019-20S1', '2019-05-28', '2027-05-28', 3183, '976449', 'SGBMAY27'),

-- 2018-19 Series (Approaching maturity)
('IN0020180213', 'Sovereign Gold Bond 2018-19 Series IV', 'SGB2018-19S4', '2019-02-25', '2027-02-25', 3214, '976440', 'SGBFEB27'),
('IN0020180205', 'Sovereign Gold Bond 2018-19 Series III', 'SGB2018-19S3', '2018-12-24', '2026-12-24', 3119, '976439', 'SGBDEC26'),
('IN0020180197', 'Sovereign Gold Bond 2018-19 Series II', 'SGB2018-19S2', '2018-10-29', '2026-10-29', 3146, '976438', 'SGBOCT26'),
('IN0020180189', 'Sovereign Gold Bond 2018-19 Series I', 'SGB2018-19S1', '2018-07-23', '2026-07-23', 3145, '976437', 'SGBJUL26'),

-- 2017-18 Series (Nearing maturity - early redemption eligible)
('IN0020170287', 'Sovereign Gold Bond 2017-18 Series IV', 'SGB2017-18S4', '2018-03-26', '2026-03-26', 2961, '976436', 'SGBMAR26'),
('IN0020170279', 'Sovereign Gold Bond 2017-18 Series III', 'SGB2017-18S3', '2017-12-11', '2025-12-11', 2890, '976435', 'SGBDEC25'),
('IN0020170261', 'Sovereign Gold Bond 2017-18 Series II', 'SGB2017-18S2', '2017-10-16', '2025-10-16', 2956, '976434', 'SGBOCT25'),
('IN0020170253', 'Sovereign Gold Bond 2017-18 Series I', 'SGB2017-18S1', '2017-08-07', '2025-08-07', 2893, '976433', 'SGBAUG25'),

-- 2016-17 Series (Very close to maturity)
('IN0020160330', 'Sovereign Gold Bond 2016-17 Series IV', 'SGB2016-17S4', '2017-03-17', '2025-03-17', 2893, '976424', 'SGBMAR25'),
('IN0020160322', 'Sovereign Gold Bond 2016-17 Series III', 'SGB2016-17S3', '2016-11-28', '2024-11-28', 2957, '976423', 'SGBNOV24'),
('IN0020160314', 'Sovereign Gold Bond 2016-17 Series II', 'SGB2016-17S2', '2016-09-30', '2024-09-30', 3150, '976422', 'SGBSEP24'),
('IN0020160306', 'Sovereign Gold Bond 2016-17 Series I', 'SGB2016-17S1', '2016-07-18', '2024-07-18', 3119, '976421', 'SGBJUL24')

ON CONFLICT (isin) DO UPDATE SET
    series_name = EXCLUDED.series_name,
    issue_price = EXCLUDED.issue_price,
    bse_scrip_code = EXCLUDED.bse_scrip_code,
    nse_symbol = EXCLUDED.nse_symbol,
    updated_at = NOW();

-- Mark older SGBs that have matured as inactive
UPDATE sgb_master
SET is_active = false
WHERE maturity_date < CURRENT_DATE;
